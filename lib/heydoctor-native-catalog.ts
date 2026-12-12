/** Original HeyDoctor draft terminology; not an official registry or a clinical recommendation.
 * Stable internal IDs; no external codes or copied external descriptions.
 * A selection supplies editable text only, never a verified presentation or a billing code.
 * Release 1: independently authored common clinical terms, QA candidate for physician review.
 * External ISP/FONASA/LOINC/RxNorm inventories remain separate and unchanged.
 */
export type NativeCatalogDomain = "medication" | "laboratory" | "imaging";
export type NativeCatalogItem = { id: string; label: string; region?: string };
const names: Record<NativeCatalogDomain, readonly (readonly [string, string, string?])[]> = {
  "medication": [
    [
      "paracetamol",
      "Paracetamol"
    ],
    [
      "ibuprofeno",
      "Ibuprofeno"
    ],
    [
      "naproxeno",
      "Naproxeno"
    ],
    [
      "diclofenaco",
      "Diclofenaco"
    ],
    [
      "metamizol",
      "Metamizol"
    ],
    [
      "amoxicilina",
      "Amoxicilina"
    ],
    [
      "amoxicilina-clavulanico",
      "Amoxicilina / ácido clavulánico"
    ],
    [
      "azitromicina",
      "Azitromicina"
    ],
    [
      "claritromicina",
      "Claritromicina"
    ],
    [
      "cefalexina",
      "Cefalexina"
    ],
    [
      "cefadroxilo",
      "Cefadroxilo"
    ],
    [
      "doxiciclina",
      "Doxiciclina"
    ],
    [
      "nitrofurantoina",
      "Nitrofurantoína"
    ],
    [
      "fosfomicina",
      "Fosfomicina"
    ],
    [
      "metronidazol",
      "Metronidazol"
    ],
    [
      "metformina",
      "Metformina"
    ],
    [
      "empagliflozina",
      "Empagliflozina"
    ],
    [
      "dapagliflozina",
      "Dapagliflozina"
    ],
    [
      "sitagliptina",
      "Sitagliptina"
    ],
    [
      "gliclazida",
      "Gliclazida"
    ],
    [
      "losartan",
      "Losartán"
    ],
    [
      "enalapril",
      "Enalapril"
    ],
    [
      "amlodipino",
      "Amlodipino"
    ],
    [
      "hidroclorotiazida",
      "Hidroclorotiazida"
    ],
    [
      "espironolactona",
      "Espironolactona"
    ],
    [
      "furosemida",
      "Furosemida"
    ],
    [
      "bisoprolol",
      "Bisoprolol"
    ],
    [
      "carvedilol",
      "Carvedilol"
    ],
    [
      "atorvastatina",
      "Atorvastatina"
    ],
    [
      "rosuvastatina",
      "Rosuvastatina"
    ],
    [
      "ezetimiba",
      "Ezetimiba"
    ],
    [
      "levotiroxina",
      "Levotiroxina"
    ],
    [
      "omeprazol",
      "Omeprazol"
    ],
    [
      "pantoprazol",
      "Pantoprazol"
    ],
    [
      "famotidina",
      "Famotidina"
    ],
    [
      "salbutamol",
      "Salbutamol"
    ],
    [
      "budesonida",
      "Budesonida"
    ],
    [
      "budesonida-formoterol",
      "Budesonida / formoterol"
    ],
    [
      "ipratropio",
      "Bromuro de ipratropio"
    ],
    [
      "tiotropio",
      "Bromuro de tiotropio"
    ],
    [
      "loratadina",
      "Loratadina"
    ],
    [
      "cetirizina",
      "Cetirizina"
    ],
    [
      "fexofenadina",
      "Fexofenadina"
    ],
    [
      "prednisona",
      "Prednisona"
    ],
    [
      "hidrocortisona",
      "Hidrocortisona"
    ],
    [
      "clotrimazol",
      "Clotrimazol"
    ],
    [
      "fluconazol",
      "Fluconazol"
    ],
    [
      "sertralina",
      "Sertralina"
    ],
    [
      "escitalopram",
      "Escitalopram"
    ],
    [
      "fluoxetina",
      "Fluoxetina"
    ],
    [
      "colecalciferol",
      "Colecalciferol"
    ],
    [
      "cianocobalamina",
      "Cianocobalamina"
    ],
    [
      "acido-folico",
      "Ácido fólico"
    ],
    [
      "sulfato-ferroso",
      "Sulfato ferroso"
    ]
  ],
  "laboratory": [
    [
      "hemograma",
      "Hemograma completo"
    ],
    [
      "hemograma-diferencial",
      "Hemograma con diferencial leucocitario"
    ],
    [
      "reticulocitos",
      "Recuento de reticulocitos"
    ],
    [
      "vhs",
      "Velocidad de hemosedimentación (VHS)"
    ],
    [
      "pcr",
      "Proteína C reactiva"
    ],
    [
      "glicemia-ayunas",
      "Glicemia en ayunas"
    ],
    [
      "hba1c",
      "Hemoglobina glicada (HbA1c)"
    ],
    [
      "creatinina",
      "Creatinina sérica"
    ],
    [
      "urea",
      "Urea sérica"
    ],
    [
      "bun",
      "Nitrógeno ureico (BUN)"
    ],
    [
      "sodio",
      "Sodio sérico"
    ],
    [
      "potasio",
      "Potasio sérico"
    ],
    [
      "cloro",
      "Cloro sérico"
    ],
    [
      "calcio-total",
      "Calcio total sérico"
    ],
    [
      "calcio-ionico",
      "Calcio ionizado"
    ],
    [
      "magnesio",
      "Magnesio sérico"
    ],
    [
      "fosforo",
      "Fósforo sérico"
    ],
    [
      "acido-urico",
      "Ácido úrico sérico"
    ],
    [
      "perfil-lipidico",
      "Perfil lipídico"
    ],
    [
      "colesterol-total",
      "Colesterol total"
    ],
    [
      "colesterol-hdl",
      "Colesterol HDL"
    ],
    [
      "colesterol-ldl",
      "Colesterol LDL"
    ],
    [
      "trigliceridos",
      "Triglicéridos"
    ],
    [
      "perfil-hepatico",
      "Perfil hepático (especificar componentes)"
    ],
    [
      "ast",
      "Transaminasa GOT (AST)"
    ],
    [
      "alt",
      "Transaminasa GPT (ALT)"
    ],
    [
      "ggt",
      "Gamma glutamiltransferasa (GGT)"
    ],
    [
      "fosfatasa-alcalina",
      "Fosfatasa alcalina"
    ],
    [
      "bilirrubina-total",
      "Bilirrubina total"
    ],
    [
      "bilirrubina-directa",
      "Bilirrubina directa"
    ],
    [
      "albumina",
      "Albúmina sérica"
    ],
    [
      "proteinas-totales",
      "Proteínas totales séricas"
    ],
    [
      "tsh",
      "Hormona tiroestimulante (TSH)"
    ],
    [
      "t4-libre",
      "Tiroxina libre (T4 libre)"
    ],
    [
      "t4-total",
      "Tiroxina total (T4 total)"
    ],
    [
      "ferritina",
      "Ferritina sérica"
    ],
    [
      "hierro",
      "Hierro sérico"
    ],
    [
      "transferrina",
      "Transferrina sérica"
    ],
    [
      "vitamina-b12",
      "Vitamina B12"
    ],
    [
      "folato",
      "Folato sérico"
    ],
    [
      "vitamina-d",
      "25-hidroxivitamina D total"
    ],
    [
      "tp",
      "Tiempo de protrombina (TP) e INR"
    ],
    [
      "ttpa",
      "Tiempo de tromboplastina parcial activada (TTPa)"
    ],
    [
      "fibrinogeno",
      "Fibrinógeno"
    ],
    [
      "orina-completa",
      "Orina completa"
    ],
    [
      "urocultivo",
      "Urocultivo"
    ],
    [
      "rac",
      "Relación albúmina/creatinina urinaria"
    ],
    [
      "proteinuria-24h",
      "Proteinuria de 24 horas"
    ],
    [
      "hemocultivo",
      "Hemocultivo"
    ],
    [
      "coprocultivo",
      "Coprocultivo"
    ],
    [
      "parasitos",
      "Examen parasitológico de deposiciones"
    ],
    [
      "lipasa",
      "Lipasa sérica"
    ],
    [
      "amilasa",
      "Amilasa sérica"
    ],
    [
      "ck",
      "Creatina quinasa total (CK)"
    ],
    [
      "troponina-i",
      "Troponina I cardíaca"
    ],
    [
      "troponina-t",
      "Troponina T cardíaca"
    ],
    [
      "bnp",
      "Péptido natriurético tipo B (BNP)"
    ],
    [
      "ntprobnp",
      "NT-proBNP"
    ],
    [
      "gases-arteriales",
      "Gasometría arterial"
    ],
    [
      "gases-venosos",
      "Gasometría venosa"
    ],
    [
      "hcg",
      "Gonadotropina coriónica humana (β-hCG) cuantitativa"
    ],
    [
      "psa-total",
      "Antígeno prostático específico total (PSA)"
    ],
    [
      "hbsag",
      "Antígeno de superficie de hepatitis B (HBsAg)"
    ],
    [
      "anti-hcv",
      "Anticuerpos contra hepatitis C"
    ],
    [
      "vih",
      "Tamizaje de VIH (especificar método)"
    ],
    [
      "sifilis",
      "Tamizaje de sífilis (especificar método)"
    ],
    [
      "anticuerpos-ana",
      "Anticuerpos antinucleares (ANA)"
    ],
    [
      "factor-reumatoide",
      "Factor reumatoide"
    ],
    [
      "anti-ccp",
      "Anticuerpos anti-CCP"
    ]
  ],
  "imaging": [
    [
      "rx-torax",
      "Radiografía de tórax",
      "Tórax"
    ],
    [
      "rx-torax-pa-lat",
      "Radiografía de tórax PA y lateral",
      "Tórax"
    ],
    [
      "rx-abdomen",
      "Radiografía de abdomen",
      "Abdomen"
    ],
    [
      "rx-col-cervical",
      "Radiografía de columna cervical",
      "Columna cervical"
    ],
    [
      "rx-col-dorsal",
      "Radiografía de columna torácica",
      "Columna torácica"
    ],
    [
      "rx-col-lumbar",
      "Radiografía de columna lumbar",
      "Columna lumbar"
    ],
    [
      "rx-pelvis",
      "Radiografía de pelvis",
      "Pelvis"
    ],
    [
      "rx-cadera",
      "Radiografía de cadera",
      "Cadera; especificar lateralidad"
    ],
    [
      "rx-hombro",
      "Radiografía de hombro",
      "Hombro; especificar lateralidad"
    ],
    [
      "rx-codo",
      "Radiografía de codo",
      "Codo; especificar lateralidad"
    ],
    [
      "rx-muneca",
      "Radiografía de muñeca",
      "Muñeca; especificar lateralidad"
    ],
    [
      "rx-mano",
      "Radiografía de mano",
      "Mano; especificar lateralidad"
    ],
    [
      "rx-rodilla",
      "Radiografía de rodilla",
      "Rodilla; especificar lateralidad"
    ],
    [
      "rx-tobillo",
      "Radiografía de tobillo",
      "Tobillo; especificar lateralidad"
    ],
    [
      "rx-pie",
      "Radiografía de pie",
      "Pie; especificar lateralidad"
    ],
    [
      "eco-abdomen",
      "Ecografía abdominal",
      "Abdomen"
    ],
    [
      "eco-renal",
      "Ecografía renal",
      "Riñones"
    ],
    [
      "eco-vesical",
      "Ecografía vesical",
      "Vejiga"
    ],
    [
      "eco-pelvica",
      "Ecografía pélvica",
      "Pelvis"
    ],
    [
      "eco-tiroidea",
      "Ecografía tiroidea",
      "Tiroides"
    ],
    [
      "eco-partes-blandas",
      "Ecografía de partes blandas",
      ""
    ],
    [
      "eco-mamaria",
      "Ecografía mamaria",
      "Mamas; especificar lateralidad"
    ],
    [
      "eco-musculoesqueletica",
      "Ecografía musculoesquelética",
      ""
    ],
    [
      "doppler-venoso",
      "Ecografía Doppler venosa",
      ""
    ],
    [
      "doppler-arterial",
      "Ecografía Doppler arterial",
      ""
    ],
    [
      "doppler-carotideo",
      "Ecografía Doppler carotídea",
      "Vasos cervicales"
    ],
    [
      "tc-cerebro",
      "Tomografía computada de cerebro",
      "Cerebro"
    ],
    [
      "tc-torax",
      "Tomografía computada de tórax",
      "Tórax"
    ],
    [
      "tc-abdomen-pelvis",
      "Tomografía computada de abdomen y pelvis",
      "Abdomen y pelvis"
    ],
    [
      "tc-senos",
      "Tomografía computada de senos paranasales",
      "Senos paranasales"
    ],
    [
      "tc-columna",
      "Tomografía computada de columna",
      ""
    ],
    [
      "rm-cerebro",
      "Resonancia magnética de cerebro",
      "Cerebro"
    ],
    [
      "rm-col-cervical",
      "Resonancia magnética de columna cervical",
      "Columna cervical"
    ],
    [
      "rm-col-lumbar",
      "Resonancia magnética de columna lumbar",
      "Columna lumbar"
    ],
    [
      "rm-rodilla",
      "Resonancia magnética de rodilla",
      "Rodilla; especificar lateralidad"
    ],
    [
      "rm-hombro",
      "Resonancia magnética de hombro",
      "Hombro; especificar lateralidad"
    ],
    [
      "rm-pelvis",
      "Resonancia magnética de pelvis",
      "Pelvis"
    ],
    [
      "rm-abdomen",
      "Resonancia magnética de abdomen",
      "Abdomen"
    ],
    [
      "mamografia",
      "Mamografía",
      "Mamas; especificar lateralidad y finalidad"
    ],
    [
      "densitometria",
      "Densitometría ósea",
      "Especificar región anatómica"
    ]
  ]
};
const prefixes = {medication:"HD-PHARMA",laboratory:"HD-LAB",imaging:"HD-IMG"} as const;
const norm = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es").trim();
export function searchNativeCatalog(domain:NativeCatalogDomain, query:string): NativeCatalogItem[] {
  const term = norm(query.slice(0,128));
  if(term.length<2) return [];
  const tokens=term.split(/\s+/);
  return names[domain].filter(row=>tokens.every(token=>norm(row[1]+" "+row[0]+" "+(row[2]??"")).includes(token)))
    .slice(0,25).map(([id,label,region])=>({id:prefixes[domain]+"-"+id,label,...(region?{region}:{})}));
}
