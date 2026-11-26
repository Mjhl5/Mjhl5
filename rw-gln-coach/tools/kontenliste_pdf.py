# Erzeugt docs/Kontenliste-LG5.pdf – alle Konten aus den Unterlagen (Lerngebiet 5, IKR)
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

FD = '/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('DV', FD + 'DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB', FD + 'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFontFamily('DV', normal='DV', bold='DVB', italic='DV', boldItalic='DVB')

GREEN = colors.HexColor('#0b5a45')
SOFT = colors.HexColor('#e3f1eb')
RULE = colors.HexColor('#d7e2dc')
MUTED = colors.HexColor('#566760')
RED = colors.HexColor('#c3302a')

H1 = ParagraphStyle('h1', fontName='DVB', fontSize=20, leading=24, textColor=GREEN, spaceAfter=2)
SUB = ParagraphStyle('sub', fontName='DV', fontSize=9.5, leading=13, textColor=MUTED)
H2 = ParagraphStyle('h2', fontName='DVB', fontSize=11.5, leading=15, textColor=colors.white)
CELL = ParagraphStyle('cell', fontName='DV', fontSize=8.8, leading=11)
CELLB = ParagraphStyle('cellb', fontName='DVB', fontSize=8.8, leading=11)
CELLM = ParagraphStyle('cellm', fontName='DV', fontSize=8.3, leading=10.5, textColor=MUTED)
NOTE = ParagraphStyle('note', fontName='DV', fontSize=9, leading=12.5)

U = '★'  # in deinen Unterlagen
E = '○'  # ergänzt
CLASSES = [
    ('Klasse 0 – Anlagevermögen (Sachanlagen)', [
        (U, '0860', 'Büromaschinen, Organisationsmittel, Kommunikationsanlagen (EDV)', 'Nr. 339: 6520 / 6550 an 0860'),
        (E, '0700', 'Technische Anlagen und Maschinen', 'Abschreibung von Maschinen'),
        (E, '0840', 'Fuhrpark', 'Lkw, Pkw'),
        (E, '0870', 'Büromöbel und sonstige Geschäftsausstattung', '')]),
    ('Klasse 1 – Finanzanlagen', [
        (U, '1500', 'Wertpapiere des Anlagevermögens', 'Nr. 337 (Aktienpaket)')]),
    ('Klasse 2 – Umlaufvermögen und aktive Rechnungsabgrenzung', [
        (U, '2000', 'Rohstoffe', 'Inventur/NWP: 6000 an 2000'),
        (E, '2010', 'Vorprodukte/Fremdbauteile', 'Bestandskonto zu 6010'),
        (U, '2020', 'Hilfsstoffe', '6020 an 2020'),
        (U, '2030', 'Betriebsstoffe', '6030 an 2030'),
        (U, '2400', 'Forderungen aus Lieferungen und Leistungen', 'Verkauf auf Ziel; Umbuchung 2470 an 2400'),
        (U, '2470', 'Zweifelhafte Forderungen', 'S. 21/22, Nr. 349/350'),
        (U, '2600', 'Vorsteuer', 'Aufgaben 308/309, FOS 2014'),
        (U, '2690', 'Übrige sonstige Forderungen', 'Ertrag alt, Geld neu: 2690 an 5710'),
        (E, '2700', 'Wertpapiere des Umlaufvermögens', ''),
        (U, '2800', 'Bank (Guthaben bei Kreditinstituten)', 'überall'),
        (U, '2880', 'Kasse', 'Kassendifferenzen, Privatentnahme'),
        (U, '2900', 'Aktive Jahresabgrenzung (ARAP)', 'Aufgabe 312: 2900 an Aufwand')]),
    ('Klasse 3 – Eigenkapital und Rückstellungen', [
        (E, '3000', 'Eigenkapital / Gezeichnetes Kapital', ''),
        (U, '3001', 'Privatkonto', 'Privatentnahme: 3001 an 2880'),
        (E, '3210', 'Gesetzliche Rücklagen', '5.5 Rücklagen'),
        (U, '3700', 'Pensionsrückstellungen', 'S. 12'),
        (U, '3800', 'Steuerrückstellungen', 'S. 12'),
        (U, '3900', 'Sonstige Rückstellungen', 'S. 12, FOS 2014')]),
    ('Klasse 4 – Verbindlichkeiten und passive Rechnungsabgrenzung', [
        (U, '4250', 'Langfristige Bankverbindlichkeiten (Darlehen)', 'Fremdwährung über 1 Jahr: 2800 an 4250, 6940 an 4250'),
        (U, '4400', 'Verbindlichkeiten aus Lieferungen und Leistungen', 'Einkauf auf Ziel, Fremdwährung bis 1 Jahr'),
        (U, '44002 / 44003', 'Kreditoren (Personenkonten zu 4400)', 'FOS 2014'),
        (U, '4800', 'Umsatzsteuer', 'Verkauf; Forderungsausfall (4800 im Soll)'),
        (U, '4830', 'Sonstige Verbindlichkeiten gegenüber Finanzbehörden', 'Aufgabe 308 Nr. 8b (auf dem Blatt schlecht lesbar)'),
        (U, '4890', 'Übrige sonstige Verbindlichkeiten', 'Aufwand alt, Zahlung neu: Aufwand an 4890'),
        (U, '4900', 'Passive Jahresabgrenzung (PRAP)', 'FOS 2015, 3.2')]),
    ('Klasse 5 – Erträge', [
        (U, '5000', 'Umsatzerlöse für eigene Erzeugnisse', 'S. 21'),
        (U, '5401', 'Miet- und Pachterträge', '308, 312, FOS 2015'),
        (U, '5430', 'Andere sonstige betriebliche Erträge', 'Kassenüberschuss, Kursgewinn: 4400 an 5430'),
        (E, '5440', 'Erträge aus Zuschreibungen (Anlagevermögen)', 'Wertaufholung'),
        (U, '5455', 'Erträge aus abgeschriebenen Forderungen', 'S. 22, Nr. 352'),
        (U, '5490', 'Periodenfremde Erträge', 'Rückstellung zu hoch'),
        (U, '5710', 'Zinserträge', '308, 309, 312')]),
    ('Klasse 6 – Betriebliche Aufwendungen', [
        (U, '6000', 'Aufwendungen für Rohstoffe', 'Aufgabenblatt, Nr. 362/378'),
        (U, '6010', 'Aufwendungen für Vorprodukte/Fremdbauteile', 'Nr. 359/360/372'),
        (U, '6020', 'Aufwendungen für Hilfsstoffe', 'Aufgabenblatt'),
        (U, '6030', 'Aufwendungen für Betriebsstoffe', 'Aufgabenblatt'),
        (U, '6050', 'Aufwendungen für Energie', '309'),
        (U, '6150', 'Vertriebsprovisionen', '308'),
        (U, '6160', 'Fremdinstandhaltung', '309'),
        (U, '6200', 'Löhne', '308'),
        (U, '6420', 'Beiträge zur Berufsgenossenschaft', '312'),
        (U, '6520', 'Abschreibungen auf Sachanlagen', 'Nr. 339'),
        (U, '6550', 'Außerplanmäßige Abschreibungen auf Sachanlagen', 'Nr. 339'),
        (U, '6700', 'Mietaufwendungen', '308, 309, 312'),
        (E, '6770', 'Rechts- und Beratungskosten', 'Rückstellung für Prozesskosten'),
        (U, '6800', 'Büromaterial', '308'),
        (U, '6820', 'Portokosten', '308 Nr. 7a (auf dem Blatt schlecht lesbar)'),
        (E, '6870', 'Werbung', ''),
        (U, '6900', 'Versicherungsbeiträge', '312'),
        (U, '6940', 'Sonstige Aufwendungen', 'Kassenfehlbetrag, Kursverlust: 6940 an 4400'),
        (U, '6951', 'Abschreibungen auf Forderungen wegen Uneinbringlichkeit', 'S. 22, Nr. 349/350'),
        (E, '6980', 'Zuführungen zu Rückstellungen für Gewährleistung', 'Garantie-Rückstellung'),
        (U, '6990', 'Periodenfremde Aufwendungen', 'Rückstellung zu niedrig, FOS 2014')]),
    ('Klasse 7 – Weitere Aufwendungen', [
        (U, '7020', 'Grundsteuer', '312'),
        (E, '7030', 'Kraftfahrzeugsteuer', 'sonstige Steuern (GuV)'),
        (E, '7400', 'Abschreibungen auf Finanzanlagen', ''),
        (U, '7510', 'Zinsaufwendungen', '308, 309, 312, S. 24'),
        (E, '7700', 'Gewerbesteuer', 'Steuerrückstellung: 7700 an 3800')]),
    ('Klasse 8 – Abschluss', [
        (U, '8010', 'Schlussbilanzkonto (SBK)', 'S. 24/25: 4400 an 8010')]),
]
TRAPS = [
    ('6940', 'Sonstige Aufwendungen', '6540', 'Abschreibungen auf GWG'),
    ('4890', 'Sonstige Verbindlichkeiten', '4850', 'Verbindlichkeiten gegenüber Mitarbeitern'),
    ('2690', 'Sonstige Forderungen', '2650', 'Forderungen an Mitarbeiter'),
    ('4900', 'PRAP', '3900', 'Sonstige Rückstellungen'),
    ('2600', 'Vorsteuer', '1600', 'Sonstige Finanzanlagen'),
    ('3001', 'Privatkonto', '7001', 'gibt es nicht'),
]

W = A4[0] - 30 * mm
COLS = [8 * mm, 22 * mm, 72 * mm, W - 102 * mm]


def class_block(title, rows):
    head = Table([[Paragraph(title, H2)]], colWidths=[W])
    head.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), GREEN), ('LEFTPADDING', (0, 0), (-1, -1), 7),
                              ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
    data = [[Paragraph('', CELLM), Paragraph('Nr.', CELLM), Paragraph('Konto', CELLM), Paragraph('Wo vorgekommen / typische Buchung', CELLM)]]
    for mark, nr, name, where in rows:
        data.append([Paragraph(mark, ParagraphStyle('m', parent=CELL, textColor=GREEN if mark == U else MUTED)),
                     Paragraph(nr, CELLB), Paragraph(name, CELL), Paragraph(where, CELLM)])
    t = Table(data, colWidths=COLS, repeatRows=1)
    st = [('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LINEBELOW', (0, 0), (-1, -1), 0.4, RULE),
          ('TOPPADDING', (0, 0), (-1, -1), 3.2), ('BOTTOMPADDING', (0, 0), (-1, -1), 3.2),
          ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5),
          ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f5f8f6'))]
    for i, r in enumerate(rows, start=1):
        if r[0] == U:
            st.append(('BACKGROUND', (0, i), (0, i), SOFT))
    t.setStyle(TableStyle(st))
    return [KeepTogether([head, t]) if len(rows) <= 12 else head, t if len(rows) > 12 else Spacer(1, 0), Spacer(1, 7 * mm)]


def footer(c, doc):
    c.saveState()
    c.setFont('DV', 7.5)
    c.setFillColor(MUTED)
    c.drawString(15 * mm, 10 * mm, 'RW GLN Coach · Kontenliste Lerngebiet 5 (IKR) · zum Abgleich mit dem Kontenrahmen deines Lehrers')
    c.drawRightString(A4[0] - 15 * mm, 10 * mm, 'Seite %d' % doc.page)
    c.restoreState()


def build(path):
    doc = SimpleDocTemplate(path, pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=14 * mm, bottomMargin=18 * mm,
                            title='Kontenliste Lerngebiet 5 (IKR)', author='RW GLN Coach', subject='Alle Konten aus den Unterrichtsunterlagen')
    n_u = sum(1 for _, rows in CLASSES for r in rows if r[0] == U)
    n_e = sum(1 for _, rows in CLASSES for r in rows if r[0] == E)
    story = [Paragraph('Kontenliste LG 5 – Jahresabschluss (IKR)', H1),
             Paragraph('Alle Konten aus deinen Blättern, Skripten und Lehrer-Lösungen – zum Vergleich mit dem Kontenrahmen deines Lehrers.', SUB),
             Spacer(1, 3 * mm)]
    legend = Table([[Paragraph('<font color="#0b5a45">★</font> in deinen Unterlagen vorgekommen (%d Konten)' % n_u, NOTE),
                     Paragraph('<font color="#566760">○</font> laut IKR-Blatt passend zu den Themen ergänzt (%d Konten)' % n_e, NOTE)]], colWidths=[W / 2, W / 2])
    legend.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f5f8f6')), ('LEFTPADDING', (0, 0), (-1, -1), 7),
                                ('TOPPADDING', (0, 0), (-1, -1), 6), ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
    story += [legend, Spacer(1, 6 * mm)]
    for title, rows in CLASSES:
        story += class_block(title, rows)
    # Verwechslungsgefahr
    head = Table([[Paragraph('Nicht verwechseln – kam in deinen Blättern schon vor', H2)]], colWidths=[W])
    head.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), RED), ('LEFTPADDING', (0, 0), (-1, -1), 7), ('TOPPADDING', (0, 0), (-1, -1), 5), ('BOTTOMPADDING', (0, 0), (-1, -1), 5)]))
    data = [[Paragraph('<b>%s</b> %s' % (a, an), CELL), Paragraph('≠', ParagraphStyle('ne', parent=CELLB, textColor=RED, alignment=1)), Paragraph('<b>%s</b> %s' % (b, bn), CELL)] for a, an, b, bn in TRAPS]
    t = Table(data, colWidths=[W * 0.46, W * 0.08, W * 0.46])
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.4, RULE), ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')]))
    story += [KeepTogether([head, t, Spacer(1, 4 * mm),
              Paragraph('Tipp: Wenn der Kontenrahmen deines Lehrers bei einer Nummer abweicht, gilt die Nummer des Lehrers. Schick ein Foto davon, dann wird die App angepasst.', SUB)])]
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return n_u, n_e


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'Kontenliste-LG5.pdf')
    print(build(os.path.normpath(out)), os.path.normpath(out))
