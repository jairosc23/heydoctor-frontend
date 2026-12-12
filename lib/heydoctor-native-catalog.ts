import { reviewedDrafts } from "./heydoctor-reviewed-catalog";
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
    ],
    ["metoprolol","Metoprolol"],
    ["atenolol","Atenolol"],
    ["propranolol","Propranolol"],
    ["ramipril","Ramipril"],
    ["lisinopril","Lisinopril"],
    ["indapamida","Indapamida"],
    ["clortalidona","Clortalidona"],
    ["torasemida","Torasemida"],
    ["eplerenona","Eplerenona"],
    ["diltiazem","Diltiazem"],
    ["verapamilo","Verapamilo"],
    ["digoxina","Digoxina"],
    ["amiodarona","Amiodarona"],
    ["acido-acetilsalicilico","Ácido acetilsalicílico"],
    ["clopidogrel","Clopidogrel"],
    ["ticagrelor","Ticagrelor"],
    ["apixaban","Apixabán"],
    ["rivaroxaban","Rivaroxabán"],
    ["dabigatran","Dabigatrán"],
    ["warfarina","Warfarina"],
    ["acenocumarol","Acenocumarol"],
    ["enoxaparina","Enoxaparina"],
    ["pravastatina","Pravastatina"],
    ["simvastatina","Simvastatina"],
    ["fenofibrato","Fenofibrato"],
    ["gemfibrozilo","Gemfibrozilo"],
    ["linagliptina","Linagliptina"],
    ["vildagliptina","Vildagliptina"],
    ["glimepirida","Glimepirida"],
    ["pioglitazona","Pioglitazona"],
    ["acarbosa","Acarbosa"],
    ["semaglutida","Semaglutida"],
    ["liraglutida","Liraglutida"],
    ["dulaglutida","Dulaglutida"],
    ["insulina-humana-regular","Insulina humana regular"],
    ["insulina-nph","Insulina humana NPH"],
    ["insulina-glargina","Insulina glargina"],
    ["insulina-lispro","Insulina lispro"],
    ["insulina-aspart","Insulina aspart"],
    ["insulina-degludec","Insulina degludec"],
    ["metimazol","Metimazol"],
    ["propiltiouracilo","Propiltiouracilo"],
    ["alopurinol","Alopurinol"],
    ["colchicina","Colchicina"],
    ["febuxostat","Febuxostat"],
    ["alendronato","Alendronato"],
    ["risedronato","Risedronato"],
    ["carbonato-calcio","Carbonato de calcio"],
    ["calcitriol","Calcitriol"],
    ["esomeprazol","Esomeprazol"],
    ["lansoprazol","Lansoprazol"],
    ["rabeprazol","Rabeprazol"],
    ["lactulosa","Lactulosa"],
    ["macrogol","Macrogol"],
    ["bisacodilo","Bisacodilo"],
    ["loperamida","Loperamida"],
    ["ondansetron","Ondansetrón"],
    ["metoclopramida","Metoclopramida"],
    ["domperidona","Domperidona"],
    ["mesalazina","Mesalazina"],
    ["sulfasalazina","Sulfasalazina"],
    ["acido-ursodesoxicolico","Ácido ursodesoxicólico"],
    ["montelukast","Montelukast"],
    ["formoterol","Formoterol"],
    ["salmeterol","Salmeterol"],
    ["fluticasona-propionato","Propionato de fluticasona"],
    ["mometasona","Mometasona"],
    ["beclometasona","Beclometasona"],
    ["desloratadina","Desloratadina"],
    ["levocetirizina","Levocetirizina"],
    ["bilastina","Bilastina"],
    ["dexametasona","Dexametasona"],
    ["metilprednisolona","Metilprednisolona"],
    ["betametasona","Betametasona"],
    ["cefuroxima","Cefuroxima"],
    ["ceftriaxona","Ceftriaxona"],
    ["cefixima","Cefixima"],
    ["cefotaxima","Cefotaxima"],
    ["clindamicina","Clindamicina"],
    ["ciprofloxacino","Ciprofloxacino"],
    ["levofloxacino","Levofloxacino"],
    ["moxifloxacino","Moxifloxacino"],
    ["trimetoprim-sulfametoxazol","Trimetoprim / sulfametoxazol"],
    ["gentamicina","Gentamicina"],
    ["amikacina","Amikacina"],
    ["penicilina-benzatinica","Bencilpenicilina benzatina"],
    ["aciclovir","Aciclovir"],
    ["valaciclovir","Valaciclovir"],
    ["oseltamivir","Oseltamivir"],
    ["terbinafina","Terbinafina"],
    ["itraconazol","Itraconazol"],
    ["nistatina","Nistatina"],
    ["albendazol","Albendazol"],
    ["mebendazol","Mebendazol"],
    ["ivermectina","Ivermectina"],
    ["permetrina","Permetrina"],
    ["mupirocina","Mupirocina"],
    ["acido-fusidico","Ácido fusídico"],
    ["celecoxib","Celecoxib"],
    ["etoricoxib","Etoricoxib"],
    ["meloxicam","Meloxicam"],
    ["ketoprofeno","Ketoprofeno"],
    ["ketorolaco","Ketorolaco"],
    ["duloxetina","Duloxetina"],
    ["venlafaxina","Venlafaxina"],
    ["desvenlafaxina","Desvenlafaxina"],
    ["bupropion","Bupropión"],
    ["mirtazapina","Mirtazapina"],
    ["trazodona","Trazodona"],
    ["amitriptilina","Amitriptilina"],
    ["nortriptilina","Nortriptilina"],
    ["paroxetina","Paroxetina"],
    ["gabapentina","Gabapentina"],
    ["pregabalina","Pregabalina"],
    ["lamotrigina","Lamotrigina"],
    ["levetiracetam","Levetiracetam"],
    ["carbamazepina","Carbamazepina"],
    ["oxcarbazepina","Oxcarbazepina"],
    ["acido-valproico","Ácido valproico"],
    ["topiramato","Topiramato"],
    ["levodopa-carbidopa","Levodopa / carbidopa"],
    ["pramipexol","Pramipexol"],
    ["rasagilina","Rasagilina"],
    ["donepezilo","Donepezilo"],
    ["memantina","Memantina"],
    ["rivastigmina","Rivastigmina"],
    ["tamsulosina","Tamsulosina"],
    ["alfuzosina","Alfuzosina"],
    ["finasterida","Finasterida"],
    ["dutasterida","Dutasterida"],
    ["solifenacina","Solifenacina"],
    ["mirabegron","Mirabegrón"],
    ["latanoprost","Latanoprost"],
    ["timolol","Timolol"],
    ["dorzolamida","Dorzolamida"],
    ["brimonidina","Brimonidina"],
    ["olopatadina","Olopatadina"],
    ["ciclopirox","Ciclopirox"],
    ["adapaleno","Adapaleno"],
    ["tretinoina","Tretinoína"],
    ["peroxido-benzoilo","Peróxido de benzoilo"],
    ["acido-azelaico","Ácido azelaico"],
    ["tacrolimus","Tacrolimus"],
    ["pimecrolimus","Pimecrolimus"],
    ["clobetasol","Clobetasol"],
    ["triamcinolona","Triamcinolona"],
    ["hidroxicloroquina","Hidroxicloroquina"],
    ["metotrexato","Metotrexato"],
    ["azatioprina","Azatioprina"],
    ["ext-acamprosato","Acamprosato"],
    ["ext-acetazolamida","Acetazolamida"],
    ["ext-acetilcisteina","Acetilcisteína"],
    ["ext-alfacalcidol","Alfacalcidol"],
    ["ext-amantadina","Amantadina"],
    ["ext-ambrisentan","Ambrisentán"],
    ["ext-amilorida","Amilorida"],
    ["ext-apomorfina","Apomorfina"],
    ["ext-atovacuona","Atovacuona"],
    ["ext-baclofeno","Baclofeno"],
    ["ext-betahistina","Betahistina"],
    ["ext-bicalutamida","Bicalutamida"],
    ["ext-bromocriptina","Bromocriptina"],
    ["ext-buspirona","Buspirona"],
    ["ext-cabergolina","Cabergolina"],
    ["ext-candesartan","Candesartán"],
    ["ext-capecitabina","Capecitabina"],
    ["ext-carbimazol","Carbimazol"],
    ["ext-cefaclor","Cefaclor"],
    ["ext-cefpodoxima","Cefpodoxima"],
    ["ext-cilostazol","Cilostazol"],
    ["ext-cinacalcet","Cinacalcet"],
    ["ext-cinarizina","Cinarizina"],
    ["ext-colestiramina","Colestiramina"],
    ["ext-dantroleno","Dantroleno"],
    ["ext-dapsona","Dapsona"],
    ["ext-desmopresina","Desmopresina"],
    ["ext-dexlansoprazol","Dexlansoprazol"],
    ["ext-dienogest","Dienogest"],
    ["ext-dronedarona","Dronedarona"],
    ["ext-entacapona","Entacapona"],
    ["ext-flecainida","Flecainida"],
    ["ext-fludrocortisona","Fludrocortisona"],
    ["ext-flunarizina","Flunarizina"],
    ["ext-flutamida","Flutamida"],
    ["ext-folinato-calcico","Folinato cálcico"],
    ["ext-glicopirronio","Glicopirronio"],
    ["ext-indacaterol","Indacaterol"],
    ["ext-isotretinoina","Isotretinoína"],
    ["ext-ivabradina","Ivabradina"],
    ["ext-ketotifeno","Ketotifeno"],
    ["ext-lacosamida","Lacosamida"],
    ["ext-leflunomida","Leflunomida"],
    ["ext-letrozol","Letrozol"],
    ["ext-nebivolol","Nebivolol"],
    ["ext-nicorandil","Nicorandil"],
    ["ext-nifedipino","Nifedipino"],
    ["ext-olmesartan","Olmesartán"],
    ["ext-orlistat","Orlistat"],
    ["ext-oxibutinina","Oxibutinina"],
    ["ext-piridostigmina","Piridostigmina"],
    ["ext-pitavastatina","Pitavastatina"],
    ["ext-propafenona","Propafenona"],
    ["ext-rifaximina","Rifaximina"],
    ["ext-ropinirol","Ropinirol"],
    ["ext-rotigotina","Rotigotina"],
    ["ext-selegilina","Selegilina"],
    ["ext-silodosina","Silodosina"],
    ["ext-sotalol","Sotalol"],
    ["ext-tafluprost","Tafluprost"],
    ["ext-tadalafil","Tadalafil"],
    ["ext-telmisartan","Telmisartán"],
    ["ext-terazosina","Terazosina"],
    ["ext-tizanidina","Tizanidina"],
    ["ext-tolterodina","Tolterodina"],
    ["ext-travoprost","Travoprost"],
    ["ext-trimetazidina","Trimetazidina"],
    ["ext-umeclidinio","Umeclidinio"],
    ["ext-voriconazol","Voriconazol"],
    ["ext-zafirlukast","Zafirlukast"]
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
    ],
    ["hematocrito","Hematocrito"],
    ["hemoglobina","Hemoglobina"],
    ["plaquetas","Recuento de plaquetas"],
    ["leucocitos","Recuento de leucocitos"],
    ["eosinofilos","Recuento absoluto de eosinófilos"],
    ["frotis","Frotis de sangre periférica"],
    ["d-dimero","Dímero D"],
    ["antitrombina","Actividad de antitrombina"],
    ["glucosa-2h","Glucosa plasmática a las 2 horas de sobrecarga oral (especificar protocolo)"],
    ["insulina-ayunas","Insulina en ayunas"],
    ["peptido-c","Péptido C"],
    ["cistatina-c","Cistatina C sérica"],
    ["osmolalidad-serica","Osmolalidad sérica"],
    ["osmolalidad-urinaria","Osmolalidad urinaria"],
    ["sodio-urinario","Sodio urinario (especificar muestra)"],
    ["potasio-urinario","Potasio urinario (especificar muestra)"],
    ["creatinina-urinaria","Creatinina urinaria (especificar muestra)"],
    ["cociente-proteina-creatinina","Relación proteína/creatinina urinaria"],
    ["ldh","Lactato deshidrogenasa (LDH)"],
    ["lactato","Lactato sanguíneo"],
    ["amonio","Amonio plasmático"],
    ["bilirrubina-indirecta","Bilirrubina indirecta"],
    ["electroforesis-proteinas","Electroforesis de proteínas séricas"],
    ["inmunofijacion","Inmunofijación sérica"],
    ["iga","Inmunoglobulina A sérica"],
    ["igg","Inmunoglobulina G sérica"],
    ["igm","Inmunoglobulina M sérica"],
    ["ige","Inmunoglobulina E total"],
    ["c3","Complemento C3"],
    ["c4","Complemento C4"],
    ["anti-dsdna","Anticuerpos anti-ADN de doble cadena"],
    ["anti-tpo","Anticuerpos antiperoxidasa tiroidea"],
    ["anti-tg","Anticuerpos antitiroglobulina"],
    ["t3-libre","Triyodotironina libre"],
    ["t3-total","Triyodotironina total"],
    ["pth","Parathormona intacta"],
    ["cortisol-am","Cortisol sérico matutino"],
    ["acth","Hormona adrenocorticotropa (ACTH)"],
    ["prolactina","Prolactina"],
    ["fsh","Hormona foliculoestimulante (FSH)"],
    ["lh","Hormona luteinizante (LH)"],
    ["estradiol","Estradiol"],
    ["progesterona","Progesterona"],
    ["testosterona-total","Testosterona total"],
    ["shbg","Globulina transportadora de hormonas sexuales"],
    ["psa-libre","Antígeno prostático específico libre"],
    ["afp","Alfafetoproteína"],
    ["cea","Antígeno carcinoembrionario"],
    ["ca125","CA 125"],
    ["ca199","CA 19-9"],
    ["ca153","CA 15-3"],
    ["anti-hbs","Anticuerpos contra antígeno de superficie de hepatitis B"],
    ["anti-hbc-total","Anticuerpos totales anti-HBc"],
    ["anti-hav-igm","Anticuerpos IgM contra hepatitis A"],
    ["vdrl","VDRL (especificar muestra)"],
    ["rpr","RPR sérico"],
    ["toxoplasma-igg","Anticuerpos IgG contra Toxoplasma gondii"],
    ["toxoplasma-igm","Anticuerpos IgM contra Toxoplasma gondii"],
    ["rubeola-igg","Anticuerpos IgG contra rubéola"],
    ["cmv-igg","Anticuerpos IgG contra citomegalovirus"],
    ["cmv-igm","Anticuerpos IgM contra citomegalovirus"],
    ["antigeno-hp-heces","Antígeno de Helicobacter pylori en deposiciones"],
    ["sangre-oculta-inmunoquimica","Sangre oculta en deposiciones por método inmunoquímico"],
    ["calprotectina","Calprotectina fecal"],
    ["elastasa-fecal","Elastasa pancreática fecal"],
    ["anti-ttg-iga","Anticuerpos IgA antitransglutaminasa tisular"],
    ["anti-endomisio-iga","Anticuerpos IgA antiendomisio"],
    ["cultivo-herida","Cultivo de muestra de herida (especificar sitio)"],
    ["cultivo-esputo","Cultivo bacteriano de esputo"],
    ["micologico-directo","Examen micológico directo (especificar muestra)"],
    ["cultivo-hongos","Cultivo de hongos (especificar muestra)"],
    ["baciloscopia","Baciloscopía (especificar muestra)"],
    ["procalcitonina","Procalcitonina"],
    ["antibiograma","Susceptibilidad antimicrobiana del aislamiento (según cultivo)"],
    ["grupo-rh","Grupo sanguíneo ABO y RhD"],
    ["coombs-directo","Prueba de antiglobulina directa"],
    ["coombs-indirecto","Prueba de antiglobulina indirecta"],
    ["agregacion-plaquetaria","Estudio de agregación plaquetaria (especificar agonistas)"],
    ["actividad-factor-viii","Actividad del factor VIII"],
    ["actividad-factor-ix","Actividad del factor IX"],
    ["actividad-factor-xi","Actividad del factor XI"],
    ["von-willebrand-antigeno","Antígeno del factor von Willebrand"],
    ["proteina-c-actividad","Actividad de proteína C"],
    ["proteina-s-libre","Proteína S libre"],
    ["anticoagulante-lupico","Estudio de anticoagulante lúpico"],
    ["anticardiolipina-igg","Anticuerpos anticardiolipina IgG"],
    ["anticardiolipina-igm","Anticuerpos anticardiolipina IgM"],
    ["beta2-glicoproteina-igg","Anticuerpos anti-beta-2-glicoproteína I IgG"],
    ["beta2-glicoproteina-igm","Anticuerpos anti-beta-2-glicoproteína I IgM"],
    ["haptoglobina","Haptoglobina sérica"],
    ["saturacion-transferrina","Saturación de transferrina"],
    ["capacidad-fijacion-hierro","Capacidad total de fijación del hierro"],
    ["hemoglobina-electroforesis","Estudio de fracciones de hemoglobina"],
    ["g6pd","Actividad eritrocitaria de glucosa-6-fosfato deshidrogenasa"],
    ["fructosamina","Fructosamina sérica"],
    ["cetonas-sangre","Beta-hidroxibutirato sanguíneo"],
    ["cobre","Cobre sérico"],
    ["ceruloplasmina","Ceruloplasmina"],
    ["zinc","Zinc sérico"],
    ["selenio","Selenio sérico"],
    ["vitamina-a","Retinol sérico"],
    ["vitamina-e","Alfa-tocoferol sérico"],
    ["homocisteina","Homocisteína plasmática"],
    ["acido-metilmalonico","Ácido metilmalónico (especificar muestra)"],
    ["alfa1-antitripsina","Alfa-1-antitripsina sérica"],
    ["apolipoproteina-b","Apolipoproteína B"],
    ["lipoproteina-a","Lipoproteína(a)"],
    ["ck-mb","CK-MB (especificar método)"],
    ["aldosterona","Aldosterona plasmática (especificar condiciones de toma)"],
    ["renina","Renina (especificar método y condiciones de toma)"],
    ["cortisol-urinario","Cortisol libre urinario de 24 horas"],
    ["dheas","Sulfato de dehidroepiandrosterona (DHEA-S)"],
    ["17oh-progesterona","17-hidroxiprogesterona"],
    ["igf1","Factor de crecimiento similar a la insulina 1"],
    ["amh","Hormona antimülleriana"],
    ["tsh-receptor-ab","Anticuerpos contra receptor de TSH"],
    ["calcitonina","Calcitonina sérica"],
    ["tiroglobulina","Tiroglobulina sérica"],
    ["metanefrinas-plasma","Metanefrinas libres plasmáticas"],
    ["metanefrinas-orina","Metanefrinas urinarias fraccionadas de 24 horas"],
    ["anti-ro","Anticuerpos anti-SSA/Ro"],
    ["anti-la","Anticuerpos anti-SSB/La"],
    ["anti-sm","Anticuerpos anti-Sm"],
    ["anti-rnp","Anticuerpos anti-RNP"],
    ["anti-scl70","Anticuerpos anti-topoisomerasa I"],
    ["anti-centromero","Anticuerpos anticentrómero"],
    ["anti-mpo","Anticuerpos antimieloperoxidasa"],
    ["anti-pr3","Anticuerpos antiproteinasa 3"],
    ["anti-mbg","Anticuerpos antimembrana basal glomerular"],
    ["anti-mitocondria","Anticuerpos antimitocondriales"],
    ["anti-musculo-liso","Anticuerpos antimúsculo liso"],
    ["anti-lkm1","Anticuerpos anti-LKM1"],
    ["cadenas-ligeras-libres","Cadenas ligeras libres séricas y cociente kappa/lambda"],
    ["crioglobulinas","Crioglobulinas séricas"],
    ["anti-hav-total","Anticuerpos totales contra hepatitis A"],
    ["anti-hbc-igm","Anticuerpos IgM anti-HBc"],
    ["hbeag","Antígeno e de hepatitis B"],
    ["anti-hbe","Anticuerpos contra antígeno e de hepatitis B"],
    ["hbv-dna","ADN de hepatitis B cuantitativo"],
    ["hcv-rna","ARN de hepatitis C cuantitativo"],
    ["hiv-rna","ARN de VIH-1 cuantitativo"],
    ["ebv-vca-igm","Anticuerpos IgM contra antígeno de cápside de Epstein-Barr"],
    ["ebv-vca-igg","Anticuerpos IgG contra antígeno de cápside de Epstein-Barr"],
    ["ebv-ebna-igg","Anticuerpos IgG contra antígeno nuclear de Epstein-Barr"],
    ["rubeola-igm","Anticuerpos IgM contra rubéola"],
    ["varicela-igg","Anticuerpos IgG contra virus varicela-zóster"],
    ["chagas-serologia","Serología para Trypanosoma cruzi (según algoritmo diagnóstico)"],
    ["igra","Ensayo de liberación de interferón gamma para tuberculosis"],
    ["chlamydia-naat","Detección molecular de Chlamydia trachomatis (especificar muestra)"],
    ["gonococo-naat","Detección molecular de Neisseria gonorrhoeae (especificar muestra)"],
    ["clostridioides-toxina","Detección de toxinas de Clostridioides difficile en deposiciones"],
    ["giardia-antigeno","Antígeno de Giardia en deposiciones"],
    ["cultivo-faringeo","Cultivo faríngeo"],
    ["cultivo-liquido-articular","Cultivo de líquido sinovial"],
    ["liquido-articular-cristales","Búsqueda de cristales en líquido sinovial"],
    ["liquido-articular-celulas","Recuento celular de líquido sinovial"],
    ["liquido-pleural-proteinas","Proteínas de líquido pleural"],
    ["liquido-pleural-ldh","LDH en líquido pleural"],
    ["liquido-ascitico-albumina","Albúmina en líquido ascítico"],
    ["liquido-ascitico-celulas","Recuento celular y diferencial de líquido ascítico"],
    ["lcr-glucosa","Glucosa en líquido cefalorraquídeo"],
    ["lcr-proteinas","Proteínas en líquido cefalorraquídeo"],
    ["lcr-celulas","Recuento celular de líquido cefalorraquídeo"],
    ["lcr-cultivo","Cultivo de líquido cefalorraquídeo"],
    ["espermiograma","Análisis seminal"],
    ["citologia-cervical","Citología cervical"],
    ["vph-alto-riesgo","Detección de VPH de alto riesgo (especificar muestra y método)"],
    ["ext-actividad-de-alfa-1-antitripsina","Actividad de alfa-1 antitripsina"],
    ["ext-anticuerpos-anti-musculo-liso","Anticuerpos anti-músculo liso"],
    ["ext-anticuerpos-anti-mitocondriales-m2","Anticuerpos anti-mitocondriales M2"],
    ["ext-anticuerpos-anti-scl70","Anticuerpos anti-Scl70"],
    ["ext-anticuerpos-anti-centromero","Anticuerpos anti-centrómero"],
    ["ext-anticuerpos-anti-jo1","Anticuerpos anti-Jo1"],
    ["ext-anticuerpos-anti-ro52","Anticuerpos anti-Ro52"],
    ["ext-anticuerpos-anti-rna-polimerasa-iii","Anticuerpos anti-RNA polimerasa III"],
    ["ext-anticuerpos-anti-receptor-de-acetilcolina","Anticuerpos anti-receptor de acetilcolina"],
    ["ext-anticuerpos-anti-musk","Anticuerpos anti-MuSK"],
    ["ext-anticuerpos-anti-membrana-basal-glomerular","Anticuerpos anti-membrana basal glomerular"],
    ["ext-actividad-de-adamts13","Actividad de ADAMTS13"],
    ["ext-actividad-de-proteina-s","Actividad de proteína S"],
    ["ext-factor-viii-actividad","Factor VIII actividad"],
    ["ext-factor-ix-actividad","Factor IX actividad"],
    ["ext-factor-xi-actividad","Factor XI actividad"],
    ["ext-antigeno-de-factor-von-willebrand","Antígeno de factor von Willebrand"],
    ["ext-actividad-de-factor-von-willebrand","Actividad de factor von Willebrand"],
    ["ext-mutacion-factor-v-leiden","Mutación factor V Leiden"],
    ["ext-mutacion-protrombina-g20210a","Mutación protrombina G20210A"],
    ["ext-electroforesis-de-hemoglobina","Electroforesis de hemoglobina"],
    ["ext-hemoglobina-fetal","Hemoglobina fetal"],
    ["ext-fosfatasa-alcalina-osea","Fosfatasa alcalina ósea"],
    ["ext-fosfatasa-alcalina-isoenzimas","Fosfatasa alcalina isoenzimas"],
    ["ext-osteocalcina","Osteocalcina"],
    ["ext-telopeptido-c-terminal-de-colageno-tipo-i","Telopéptido C terminal de colágeno tipo I"],
    ["ext-procolageno-tipo-i-propeptido-n-terminal","Procolágeno tipo I propéptido N terminal"],
    ["ext-acidos-biliares-sericos","Ácidos biliares séricos"],
    ["ext-grasa-fecal-cuantitativa","Grasa fecal cuantitativa"],
    ["ext-alfa-1-antitripsina-fecal","Alfa-1 antitripsina fecal"],
    ["ext-citrato-urinario-de-24-horas","Citrato urinario de 24 horas"],
    ["ext-oxalato-urinario-de-24-horas","Oxalato urinario de 24 horas"],
    ["ext-cistina-urinaria","Cistina urinaria"],
    ["ext-fraccion-excretada-de-sodio","Fracción excretada de sodio"],
    ["ext-metanefrinas-plasmaticas-libres","Metanefrinas plasmáticas libres"],
    ["ext-metanefrinas-urinarias-fraccionadas","Metanefrinas urinarias fraccionadas"],
    ["ext-11-desoxicortisol","11-desoxicortisol"],
    ["ext-androstenediona","Androstenediona"],
    ["ext-inhibina-b","Inhibina B"],
    ["ext-macroprolactina","Macroprolactina"],
    ["ext-tiroglobulina-con-anticuerpos-antitiroglobulina","Tiroglobulina con anticuerpos antitiroglobulina"],
    ["ext-igfbp-3","IGFBP-3"],
    ["ext-gastrina-serica","Gastrina sérica"],
    ["ext-cromogranina-a","Cromogranina A"],
    ["ext-triptasa-serica","Triptasa sérica"],
    ["ext-complemento-ch50","Complemento CH50"],
    ["ext-complemento-ah50","Complemento AH50"],
    ["ext-subclases-de-igg","Subclases de IgG"],
    ["ext-cadenas-ligeras-libres-sericas","Cadenas ligeras libres séricas"],
    ["ext-inmunofijacion-urinaria","Inmunofijación urinaria"],
    ["ext-antigeno-criptococico","Antígeno criptocócico"],
    ["ext-galactomanano","Galactomanano"],
    ["ext-beta-d-glucano","Beta-D-glucano"],
    ["ext-pcr-para-bordetella-pertussis","PCR para Bordetella pertussis"],
    ["ext-pcr-para-virus-varicela-zoster","PCR para virus varicela-zóster"],
    ["ext-pcr-para-enterovirus","PCR para enterovirus"],
    ["ext-pcr-para-citomegalovirus-cuantitativa","PCR para citomegalovirus cuantitativa"],
    ["ext-pcr-para-virus-epstein-barr-cuantitativa","PCR para virus Epstein-Barr cuantitativa"],
    ["ext-pcr-para-virus-bk","PCR para virus BK"],
    ["ext-pcr-para-parvovirus-b19","PCR para parvovirus B19"],
    ["ext-cultivo-para-dermatofitos","Cultivo para dermatofitos"],
    ["ext-cultivo-para-micobacterias","Cultivo para micobacterias"],
    ["ext-identificacion-de-micobacterias","Identificación de micobacterias"],
    ["ext-sensibilidad-antimicrobiana-para-micobacterias","Sensibilidad antimicrobiana para micobacterias"],
    ["ext-anticuerpos-anti-strongyloides","Anticuerpos anti-Strongyloides"],
    ["ext-anticuerpos-anti-toxocara","Anticuerpos anti-Toxocara"],
    ["ext-anticuerpos-anti-echinococcus","Anticuerpos anti-Echinococcus"],
    ["ext-anticuerpos-anti-trypanosoma-cruzi","Anticuerpos anti-Trypanosoma cruzi"],
    ["ext-anticuerpos-anti-cisticerco","Anticuerpos anti-cisticerco"],
    ["ext-antigeno-de-cryptosporidium-en-deposiciones","Antígeno de Cryptosporidium en deposiciones"],
    ["ext-toxina-shiga-en-deposiciones","Toxina Shiga en deposiciones"],
    ["ext-pcr-de-panel-gastrointestinal","PCR de panel gastrointestinal"],
    ["ext-pcr-de-panel-respiratorio","PCR de panel respiratorio"],
    ["ext-pcr-de-panel-meningoencefalitis","PCR de panel meningoencefalitis"]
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
    ],
    ["rx-craneo","Radiografía de cráneo","Cráneo"],
    ["rx-huesos-nasales","Radiografía de huesos nasales","Nariz"],
    ["rx-senos","Radiografía de senos paranasales","Senos paranasales"],
    ["rx-clavicula","Radiografía de clavícula","Clavícula; especificar lateralidad"],
    ["rx-costillas","Radiografía de parrilla costal","Costillas; especificar lateralidad"],
    ["rx-humero","Radiografía de húmero","Brazo; especificar lateralidad"],
    ["rx-antebrazo","Radiografía de antebrazo","Antebrazo; especificar lateralidad"],
    ["rx-femur","Radiografía de fémur","Muslo; especificar lateralidad"],
    ["rx-pierna","Radiografía de tibia y peroné","Pierna; especificar lateralidad"],
    ["rx-calcaneo","Radiografía de calcáneo","Calcáneo; especificar lateralidad"],
    ["rx-sacrococcix","Radiografía de sacro y cóccix","Sacro y cóccix"],
    ["rx-edad-osea","Radiografía para evaluación de edad ósea","Mano y muñeca; especificar protocolo"],
    ["eco-hepatobiliar","Ecografía hepatobiliar","Hígado y vías biliares"],
    ["eco-renal-vesical","Ecografía renal y vesical","Riñones y vejiga"],
    ["eco-prostatica","Ecografía prostática transabdominal","Próstata"],
    ["eco-transvaginal","Ecografía transvaginal","Pelvis"],
    ["eco-testicular","Ecografía testicular","Escroto"],
    ["eco-inguinal","Ecografía de región inguinal","Región inguinal; especificar lateralidad"],
    ["eco-obstetrica","Ecografía obstétrica (especificar finalidad y edad gestacional)","Útero gestante"],
    ["eco-cadera-infantil","Ecografía de caderas del lactante","Caderas"],
    ["eco-doppler-portal","Ecografía Doppler del sistema portal","Sistema portal"],
    ["eco-doppler-renal","Ecografía Doppler de arterias renales","Arterias renales"],
    ["ecocardiograma","Ecocardiografía transtorácica","Corazón"],
    ["tc-cerebro-sin-contraste","Tomografía computada de cerebro sin contraste","Cerebro"],
    ["tc-torax-alta-resolucion","Tomografía computada de tórax de alta resolución","Tórax"],
    ["tc-abdomen","Tomografía computada de abdomen (especificar protocolo)","Abdomen"],
    ["tc-pelvis","Tomografía computada de pelvis (especificar protocolo)","Pelvis"],
    ["tc-uro-sin-contraste","Tomografía computada de vías urinarias sin contraste (protocolo litiasis)","Vías urinarias"],
    ["tc-orbitas","Tomografía computada de órbitas (especificar protocolo)","Órbitas"],
    ["tc-temporal","Tomografía computada de huesos temporales","Huesos temporales"],
    ["tc-col-cervical","Tomografía computada de columna cervical","Columna cervical"],
    ["tc-col-toracica","Tomografía computada de columna torácica","Columna torácica"],
    ["tc-col-lumbar","Tomografía computada de columna lumbar","Columna lumbar"],
    ["angio-tc-pulmonar","Angiotomografía de arterias pulmonares","Arterias pulmonares"],
    ["angio-tc-aorta","Angiotomografía de aorta (especificar segmento)","Aorta"],
    ["rm-hipofisis","Resonancia magnética de hipófisis (especificar protocolo)","Hipófisis"],
    ["rm-orbitas","Resonancia magnética de órbitas","Órbitas"],
    ["rm-col-toracica","Resonancia magnética de columna torácica","Columna torácica"],
    ["rm-cadera","Resonancia magnética de cadera","Cadera; especificar lateralidad"],
    ["rm-tobillo","Resonancia magnética de tobillo","Tobillo; especificar lateralidad"],
    ["rm-muneca","Resonancia magnética de muñeca","Muñeca; especificar lateralidad"],
    ["rm-pie","Resonancia magnética de pie","Pie; especificar lateralidad"],
    ["rm-prostata","Resonancia magnética multiparamétrica de próstata","Próstata"],
    ["colangio-rm","Colangiorresonancia magnética","Vías biliares y pancreáticas"],
    ["mamografia-bilateral","Mamografía bilateral (especificar finalidad)","Ambas mamas"],
    ["densitometria-col-cadera","Densitometría ósea DXA de columna lumbar y cadera","Columna lumbar y cadera"],
    ["rx-esternon","Radiografía de esternón","Esternón"],
    ["rx-escapula","Radiografía de escápula","Escápula; especificar lateralidad"],
    ["rx-dedos-mano","Radiografía de dedo de mano","Especificar dedo y lateralidad"],
    ["rx-dedos-pie","Radiografía de dedo de pie","Especificar dedo y lateralidad"],
    ["rx-columna-total","Radiografía de columna completa en bipedestación","Columna completa"],
    ["rx-columna-dinamica","Radiografía dinámica de columna (especificar segmento)","Columna; especificar segmento"],
    ["rx-sacroiliacas","Radiografía de articulaciones sacroilíacas","Articulaciones sacroilíacas"],
    ["rx-rodillas-carga","Radiografía de rodillas en carga","Rodillas; especificar lateralidad y proyecciones"],
    ["eco-cuello","Ecografía cervical de partes blandas","Cuello; especificar objetivo"],
    ["eco-parotida","Ecografía de glándulas salivales","Especificar glándula y lateralidad"],
    ["eco-pared-abdominal","Ecografía de pared abdominal","Pared abdominal; especificar sitio"],
    ["eco-aorta-abdominal","Ecografía de aorta abdominal","Aorta abdominal"],
    ["eco-doppler-venoso-mi","Doppler venoso de extremidades inferiores","Especificar lateralidad y objetivo"],
    ["eco-doppler-arterial-mi","Doppler arterial de extremidades inferiores","Especificar lateralidad"],
    ["eco-doppler-venoso-ms","Doppler venoso de extremidades superiores","Especificar lateralidad"],
    ["eco-doppler-arterial-ms","Doppler arterial de extremidades superiores","Especificar lateralidad"],
    ["eco-hombro","Ecografía de hombro","Hombro; especificar lateralidad"],
    ["eco-codo","Ecografía de codo","Codo; especificar lateralidad"],
    ["eco-muneca","Ecografía de muñeca","Muñeca; especificar lateralidad"],
    ["eco-mano","Ecografía de mano","Mano; especificar lateralidad"],
    ["eco-rodilla","Ecografía de rodilla","Rodilla; especificar lateralidad"],
    ["eco-tobillo","Ecografía de tobillo","Tobillo; especificar lateralidad"],
    ["eco-pie","Ecografía de pie","Pie; especificar lateralidad"],
    ["tc-cuello","Tomografía computada de cuello (especificar protocolo)","Cuello"],
    ["tc-macizo-facial","Tomografía computada de macizo facial","Macizo facial"],
    ["tc-hombro","Tomografía computada de hombro","Hombro; especificar lateralidad"],
    ["tc-cadera","Tomografía computada de cadera","Cadera; especificar lateralidad"],
    ["tc-rodilla","Tomografía computada de rodilla","Rodilla; especificar lateralidad"],
    ["tc-tobillo","Tomografía computada de tobillo","Tobillo; especificar lateralidad"],
    ["angio-tc-cervical","Angiotomografía de vasos cervicales","Vasos cervicales"],
    ["angio-tc-cerebral","Angiotomografía cerebral","Vasos intracraneales"],
    ["angio-tc-mi","Angiotomografía arterial de extremidades inferiores","Extremidades inferiores; especificar alcance"],
    ["rm-cuello","Resonancia magnética de cuello","Cuello"],
    ["rm-codo","Resonancia magnética de codo","Codo; especificar lateralidad"],
    ["rm-mano","Resonancia magnética de mano","Mano; especificar lateralidad"],
    ["rm-muslo","Resonancia magnética de muslo","Muslo; especificar lateralidad"],
    ["rm-pierna","Resonancia magnética de pierna","Pierna; especificar lateralidad"],
    ["rm-sacroiliacas","Resonancia magnética de articulaciones sacroilíacas","Articulaciones sacroilíacas"],
    ["rm-mama","Resonancia magnética mamaria (especificar protocolo)","Mamas"],
    ["angio-rm-cerebral","Angiorresonancia cerebral","Vasos intracraneales"],
    ["angio-rm-cervical","Angiorresonancia de vasos cervicales","Vasos cervicales"],
    ["ext-radiografia-de-articulacion-acromioclavicular","Radiografía de articulación acromioclavicular"],
    ["ext-radiografia-de-articulacion-temporomandibular","Radiografía de articulación temporomandibular"],
    ["ext-radiografia-de-huesos-propios-nasales","Radiografía de huesos propios nasales"],
    ["ext-radiografia-de-orbitas","Radiografía de órbitas"],
    ["ext-radiografia-de-edad-osea","Radiografía de edad ósea"],
    ["ext-radiografia-de-escanometria-de-extremidades-inferiores","Radiografía de escanometría de extremidades inferiores"],
    ["ext-ecografia-de-diafragma","Ecografía de diafragma"],
    ["ext-ecografia-de-nervio-periferico","Ecografía de nervio periférico"],
    ["ext-ecografia-de-canal-inguinal","Ecografía de canal inguinal"],
    ["ext-ecografia-de-canal-pilorico","Ecografía de canal pilórico"],
    ["ext-ecografia-de-caderas-infantil","Ecografía de caderas infantil"],
    ["ext-ecografia-transfontanelar","Ecografía transfontanelar"],
    ["ext-ecografia-doppler-de-sistema-portal","Ecografía Doppler de sistema portal"],
    ["ext-ecografia-doppler-de-fistula-arteriovenosa","Ecografía Doppler de fístula arteriovenosa"],
    ["ext-tomografia-computada-de-mandibula","Tomografía computada de mandíbula"],
    ["ext-tomografia-computada-de-codo","Tomografía computada de codo"],
    ["ext-tomografia-computada-de-muneca","Tomografía computada de muñeca"],
    ["ext-tomografia-computada-de-mano","Tomografía computada de mano"],
    ["ext-tomografia-computada-de-pie","Tomografía computada de pie"],
    ["ext-tomografia-computada-de-esternon","Tomografía computada de esternón"],
    ["ext-tomografia-computada-de-sacro","Tomografía computada de sacro"],
    ["ext-tomografia-computada-de-articulaciones-sacroiliacas","Tomografía computada de articulaciones sacroilíacas"],
    ["ext-angiotomografia-de-arterias-renales","Angiotomografía de arterias renales"],
    ["ext-angiotomografia-de-arterias-mesentericas","Angiotomografía de arterias mesentéricas"],
    ["ext-venografia-por-tomografia-computada","Venografía por tomografía computada"],
    ["ext-resonancia-magnetica-de-articulacion-temporomandibular","Resonancia magnética de articulación temporomandibular"],
    ["ext-resonancia-magnetica-de-plexo-braquial","Resonancia magnética de plexo braquial"],
    ["ext-resonancia-magnetica-de-plexo-lumbosacro","Resonancia magnética de plexo lumbosacro"],
    ["ext-resonancia-magnetica-de-antebrazo","Resonancia magnética de antebrazo"],
    ["ext-resonancia-magnetica-de-brazo","Resonancia magnética de brazo"],
    ["ext-resonancia-magnetica-de-sacro","Resonancia magnética de sacro"],
    ["ext-resonancia-magnetica-de-recto","Resonancia magnética de recto"],
    ["ext-enterorresonancia-magnetica","Enterorresonancia magnética"],
    ["ext-venografia-por-resonancia-magnetica","Venografía por resonancia magnética"],
    ["ext-resonancia-magnetica-cardiaca","Resonancia magnética cardíaca"],
    ["ext-tomografia-por-emision-de-positrones-con-tomografia-computada-especificar-trazador","Tomografía por emisión de positrones con tomografía computada (especificar trazador)"]
  ]
};
const prefixes = {medication:"HD-PHARMA",laboratory:"HD-LAB",imaging:"HD-IMG"} as const;
const norm = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es").trim();
export function searchNativeCatalog(domain:NativeCatalogDomain, query:string): NativeCatalogItem[] {
  const term = norm(query.slice(0,128));
  if(term.length<2) return [];
  const tokens=term.split(/\s+/);
  const base: NativeCatalogItem[]=names[domain].map(([id,label,region])=>({id:prefixes[domain]+"-"+id,label,...(region?{region}:{})}));
  const ids=new Set(base.map(r=>r.id));
  const labels=new Set(base.map(r=>norm(r.label+" "+(r.region??""))));
  const extra=domain==="medication"?[]:reviewedDrafts(domain).filter(r=>!ids.has(r.id)&&!labels.has(norm(r.label+" "+(r.region??"")))).map(r=>({id:r.id,label:r.domain==="laboratory"?r.label+" · "+r.specimen:r.label,...(r.region?{region:r.region}:{})}));
  return [...base,...extra].filter(row=>tokens.every(token=>norm(row.label+" "+row.id+" "+(row.region??"")).includes(token))).slice(0,25);
}
