import type { MonographByCancer, MonographLimitations } from './types';

export const MONOGRAPH: MonographByCancer = {
  lung_cancer: {
    etiology: `A etiologia e a patogênese exatas do câncer de pulmão permanecem incertas, mas as evidências indicam que tanto fatores genéticos quanto ambientais estão estreitamente associados ao seu surgimento.

Fatores genéticos

Polimorfismos genéticos envolvidos no metabolismo de carcinógenos, na instabilidade genômica, no reparo do DNA e na regulação da proliferação celular e da apoptose são considerados potenciais fatores de suscetibilidade genética ao câncer de pulmão, sendo os polimorfismos em genes de enzimas metabólicas e em genes de reparo de danos ao DNA as duas áreas mais extensamente estudadas.

Fatores ambientais

Os fatores de risco ambientais incluem principalmente tabagismo ativo e passivo, histórico de doença pulmonar obstrutiva crônica (DPOC), exposições ocupacionais (amianto, fuligem de carvão, radônio etc.), poluição atmosférica, fumaça de óleo de cozinha, radiação ionizante e inatividade física.

Cabe ressaltar que o histórico genético confere apenas certo grau de suscetibilidade à doença e não é suficiente por si só para causá-la; o câncer de pulmão geralmente surge do efeito combinado de múltiplas alterações genéticas sob a influência de fatores ambientais e de estilo de vida.`,
    symptoms: `As manifestações clínicas do câncer de pulmão podem ser classificadas em sintomas causados pelo crescimento local do tumor primário, sintomas decorrentes da invasão de órgãos e estruturas adjacentes, sintomas de metástases à distância e manifestações extrapulmonares.

1. Sintomas causados pelo crescimento local do tumor primário

Tosse

A tosse é o sintoma de apresentação mais comum; mais de 50% dos pacientes com câncer de pulmão apresentam tosse no momento do diagnóstico.

Hemoptise

Aproximadamente 25%–40% dos pacientes com câncer de pulmão apresentam hemoptise, geralmente na forma de escarro com estrias de sangue, enquanto a hemoptise maciça é rara. A hemoptise é o sintoma mais sugestivo de câncer de pulmão.

Dispneia

Os mecanismos que levam à dispneia incluem redução da superfície alveolar devido à expansão tumoral, obstrução ou compressão das vias aéreas principais por câncer de pulmão central ou linfonodos metastáticos, atelectasia e pneumonia obstrutiva, disseminação linfangítica intrapulmonar, derrame pleural ou pericárdico e pneumonia.

Febre

A necrose do tecido tumoral ou a pneumonia secundária causada pelo tumor podem induzir febre.

Sibilos (Estridor)

Quando o tumor está localizado nas vias aéreas de grande calibre, especialmente nos brônquios principais, frequentemente causa sibilos localizados.

2. Sintomas decorrentes da invasão de órgãos e estruturas adjacentes

A invasão direta de estruturas adjacentes — como parede torácica, diafragma, pericárdio, nervo frênico, nervo laríngeo recorrente, veia cava superior ou esôfago — ou a compressão mecânica por linfonodos metastáticos aumentados podem produzir sinais e sintomas específicos, incluindo derrame pleural, rouquidão, paralisia diafragmática, disfagia, síndrome da obstrução da veia cava superior, derrame pericárdico e síndrome de Pancoast.

3. Sintomas de metástase à distância

Os mais comuns incluem cefaleia, náuseas e vômitos decorrentes de metástase no sistema nervoso central, enquanto a metástase óssea tipicamente causa dor intensa e progressivamente agravada.

4. Manifestações extrapulmonares

Além da progressão local e das metástases extratorácicas, os pacientes podem desenvolver síndromes paraneoplásicas, que ocorrem em aproximadamente 10%–20% dos pacientes com câncer de pulmão e são mais comuns no câncer de pulmão de pequenas células.`,
    diagnosis: `A investigação diagnóstica do câncer de pulmão inclui exames laboratoriais, exames de imagem, endoscopia e exame anatomopatológico.

Exames laboratoriais

Os biomarcadores comuns do câncer de pulmão primário recomendados pela National Academy of Clinical Biochemistry (NACB) e pelo European Group on Tumor Markers (EGTM) incluem antígeno carcinoembrionário (CEA), enolase neurônio-específica (NSE), fragmento da citoqueratina 19 (CYFRA21-1), pró-peptídeo liberador de gastrina (ProGRP) e antígeno do carcinoma de células escamosas (SCCAg). O uso combinado desses biomarcadores melhora a sensibilidade e a especificidade clínicas.

Exames de imagem

As modalidades de imagem incluem principalmente radiografia de tórax, TC, RM, ultrassonografia, cintilografia com radionuclídeos e PET, utilizados para diagnóstico, diagnóstico diferencial, estadiamento e reestadiamento, avaliação da ressecabilidade cirúrgica, monitoramento do tratamento e avaliação prognóstica.

Endoscopia

A endoscopia permite a visualização direta das lesões e a coleta de amostras teciduais ou celulares para exame anatomopatológico. Os procedimentos comuns incluem broncoscopia, mediastinoscopia e toracoscopia.

Exame anatomopatológico

A avaliação anatomopatológica compreende exames citológicos e histológicos; o exame histológico de tecido de biópsia pulmonar é o padrão-ouro para confirmar o câncer de pulmão.`,
    prevention: `1. Rastreamento

A China Guideline for the Screening and Early Detection of Lung Cancer recomenda o rastreamento anual com TC espiral de baixa dose para indivíduos de alto risco com idade ≥50 anos que atendam a pelo menos um critério de alto risco.

Nota: Maços-ano de tabagismo = maços fumados por dia (20 cigarros por maço) × anos de tabagismo.

2. Exercício físico

O exercício físico adequado reduz o risco de câncer de pulmão. Estudos mostram que indivíduos com altos níveis de atividade física apresentam um risco 13% menor de câncer de pulmão em comparação àqueles com baixos níveis de atividade; entre ex-fumantes e fumantes atuais com altos níveis de atividade, o risco pode ser reduzido em 32% e 20%, respectivamente.

3. Ingestão de vegetais e frutas frescas

O consumo de vegetais e frutas frescas é um fator protetor contra o câncer de pulmão. A elevada ingestão de frutas reduz o risco de câncer de pulmão em 14% nos fumantes atuais e em 9% nos ex-fumantes, enquanto a elevada ingestão de vegetais diminui o risco em 13% nos fumantes atuais.`,
    scientific_basis: `A interpretação do painel de câncer de pulmão baseia-se em estudos de suscetibilidade genética na população chinesa com classificação de qualidade de evidência GRADE (B) ou superior da China Guideline for the Screening and Early Detection of Lung Cancer.

Um estudo de 2011 publicado na Nature Genetics realizou um estudo de associação ampla do genoma (GWAS) em 8.644 casos de câncer de pulmão e 9.486 controles, confirmando 5p15 e 3q28 como loci de suscetibilidade ao câncer de pulmão e identificando três novos loci em 13q12.12 e 22q12.2 (rs753955, rs17728461 e rs36600), que aumentaram o risco de câncer de pulmão em 18% (OR = 1,18), 20% (OR = 1,20) e 29% (OR = 1,29), respectivamente.`,
  },
  pancreatic_cancer: {
    etiology: `A etiologia do câncer de pâncreas ainda não é totalmente compreendida, embora estudos epidemiológicos indiquem sua associação com múltiplos fatores de risco.

Fatores genéticos

O histórico familiar é um fator de alto risco, com cerca de 10% dos casos de câncer de pâncreas apresentando herança familiar. Embora a base genética exata continue sob investigação, estudos de GWAS associaram genes como FAM19A5, BACH1 e DAB2 à suscetibilidade ao câncer de pâncreas.

Fatores ambientais

Tabagismo prolongado, idade avançada, dieta rica em gorduras, índice de massa corporal (IMC) elevado, pancreatite crônica e diabetes mellitus concomitante são fatores de risco não genéticos reconhecidos.

Cabe ressaltar que o histórico genético confere apenas suscetibilidade e é insuficiente por si só para causar a doença; o câncer de pâncreas normalmente se desenvolve pelo efeito combinado de múltiplas alterações genéticas juntamente com fatores ambientais e de estilo de vida.`,
    symptoms: `O câncer de pâncreas é altamente maligno e progride rapidamente, porém seu início é insidioso, com sintomas precoces atípicos; a maioria dos pacientes apresenta-se em estágios intermediários ou avançados. Os sintomas iniciais dependem da localização e da extensão do tumor e incluem principalmente:

Desconforto ou dor abdominal

Um sintoma inicial comum. A maioria dos pacientes apresenta desconforto epigástrico vago, dor surda ou distensão, facilmente confundidos com distúrbios gastrointestinais ou hepatobiliares. A obstrução da saída do ducto pancreático pode agravar a dor ou o desconforto após as refeições.

Perda de peso e fadiga

80%–90% dos pacientes apresentam perda de peso, fadiga e emagrecimento no início do curso da doença devido à anorexia, ansiedade e caquexia induzida pelo tumor.

Sintomas gastrointestinais

A obstrução da porção distal do ducto colédoco e do ducto pancreático impede que a bile e o suco pancreático cheguem ao duodeno, levando à dispepsia. O comprometimento da função exócrina pancreática pode causar diarreia. Tumores avançados que invadem o duodeno podem provocar obstrução ou sangramento gastrointestinal.

Icterícia

Causada pela obstrução da via biliar, a icterícia é a característica clínica marcante do câncer de cabeça de pâncreas e pode ser acompanhada de prurido, urina escura (cor de chá) e fezes acólicas (cor de argila).

Outros sintomas

Alguns pacientes apresentam febre baixa persistente ou intermitente sem infecção biliar, e outros desenvolvem alterações nos níveis de glicemia.`,
    diagnosis: `O diagnóstico do câncer de pâncreas compreende principalmente exames laboratoriais, exames de imagem e exame histopatológico/citológico.

Exames laboratoriais

Incluem bioquímica sanguínea (ALT, AST, ácidos biliares, bilirrubina) e marcadores tumorais séricos como CA19-9, antígeno carcinoembrionário (CEA) e CA125.

Exames de imagem

Incluem TC, ultrassonografia abdominal, ultrassonografia endoscópica (EUS), CPRE (colangiopancreatografia retrógrada endoscópica), CPRM (colangiopancreatografia por ressonância magnética) e PET-TC.

Exame histopatológico e citológico

A biópsia por punção aspirativa com agulha fina guiada por EUS, ultrassonografia transabdominal ou TC — ou realizada durante laparotomia exploradora — é o padrão-ouro para o diagnóstico definitivo do câncer de pâncreas.`,
    prevention: `1. Rastreamento

População-alvo

Grupos de alto risco incluem indivíduos com predisposição hereditária ao câncer de pâncreas (histórico familiar), diabetes de início recente, pancreatite crônica e neoplasias císticas pancreáticas; o rastreamento precoce nesses quatro grupos melhora as taxas de detecção.

Itens de rastreamento

2. Prevenção no estilo de vida

Evitar o tabagismo

O tabagismo é o principal fator de risco para o câncer de pâncreas. Evitar o fumo e o álcool ajuda a retardar a progressão da pancreatite crônica e pode reduzir direta ou indiretamente o risco de câncer de pâncreas.

Controle de peso

Dietas ricas em gorduras e excesso de peso corporal são fatores de risco significativos; o IMC elevado correlaciona-se positivamente com o risco de câncer de pâncreas, enquanto manter um IMC entre 18,5 e 23,9 reduz o risco.

Manejo de doenças

Prevenir ativamente e tratar prontamente distúrbios relacionados ao pâncreas, como pancreatite crônica, colecistite, cálculos biliares e diabetes.`,
    scientific_basis: `A interpretação do painel de câncer de pâncreas faz referência a um estudo de 2011 publicado na Nature Genetics envolvendo participantes de 25 hospitais em 16 províncias e municípios da China.

Os pesquisadores realizaram um GWAS em 981 pacientes com câncer de pâncreas e 1.991 controles saudáveis, seguido de validação em 2.603 casos e 2.877 controles, identificando 5 loci de suscetibilidade associados ao câncer de pâncreas.

Análises funcionais adicionais indicaram que esses loci podem influenciar o risco de câncer de pâncreas ao afetar o estresse oxidativo celular e vias de sinalização a montante e a jusante relacionadas ao câncer.`,
  },
  colorectal_cancer: {
    etiology: `Embora a etiologia exata do câncer colorretal permaneça incerta, amplas evidências demonstram que seu desenvolvimento resulta da combinação de fatores genéticos, ambientais e de estilo de vida.

Fatores genéticos

Geneticamente, o câncer colorretal é classificado em formas familiares (incluindo polipose adenomatosa familiar e síndrome de Lynch) e formas esporádicas (causadas por variantes de suscetibilidade genética em interação com fatores ambientais).

Fatores ambientais

Os principais fatores de risco ambientais incluem tabagismo, consumo de álcool, ingestão excessiva de alimentos fritos ou carne vermelha, deficiência de vitaminas, dieta pobre em fibras e inatividade física.

O histórico genético confere suscetibilidade, e não certeza da doença; a maioria dos casos resulta do impacto cumulativo de múltiplas alterações genéticas combinadas com fatores ambientais e de estilo de vida.`,
    symptoms: `O câncer colorretal tem início insidioso, frequentemente apresentando-se no início apenas com pesquisa de sangue oculto nas fezes positiva, seguida pelas manifestações clínicas abaixo.

Alterações nos hábitos intestinais e nas fezes

Frequentemente manifesta-se como hematoquezia ou sangue oculto positivo nas fezes, com intensidade do sangramento dependente do tamanho do tumor e da profundidade da ulceração. Os pacientes também podem apresentar constipação intratável, afinamento do calibre das fezes, diarreia ou alternância entre diarreia e constipação sem fezes mucopurulentas e sanguinolentas evidentes (mais comum no câncer de cólon direito).

Dor abdominal

Mais comum no câncer de cólon direito, apresentando-se como dor surda no abdome direito ou dor envolvendo o quadrante superior direito ou mesogástrio superior; a obstrução intestinal causa dor em cólica agravada ou paroxística.

Massas retais e abdominais

O toque retal detecta massas retais firmes e nodulares com estreitamento luminal na maioria dos pacientes com câncer retal, frequentemente deixando sangue ou muco na luva examinadora.

Manifestações sistêmicas

Anemia e febre baixa são mais frequentes no câncer de cólon direito (caracterizado principalmente por sintomas sistêmicos, anemia e massa abdominal), enquanto o câncer colorretal esquerdo manifesta-se predominantemente com hematoquezia, diarreia, constipação e obstrução intestinal.`,
    diagnosis: `O diagnóstico do câncer colorretal envolve exame físico, exames laboratoriais, endoscopia e exames de imagem.

1. Exame físico

Inclui percussão/palpação abdominal (para detectar massas palpáveis) e toque retal (para avaliar tumores retais, tamanho e morfologia, detectando 60%–70% dos cânceres retais).

2. Exames laboratoriais

Pesquisa de sangue oculto nas fezes (PSOF)

O principal método de rastreamento para o câncer colorretal.

Dosagem de marcadores tumorais

CEA e CA19-9 auxiliam na avaliação da doença e no monitoramento de recidivas.

3. Endoscopia

A colonoscopia confirma o câncer colorretal ao permitir visualização direta de toda a parede e lúmen colorretais, localizando o tumor, medindo seu tamanho e avaliando preliminarmente a profundidade de infiltração.

4. Exames de imagem

TC

Essencial para o estadiamento, mostrando invasão extramural e metástase linfonodal.

Enema opaco com duplo contraste

Detecta lesões mucosas superficiais precoces, bem como lesões colorretais intermediárias e avançadas.

RM

Demonstra claramente as lesões tumorais e a invasão dos tecidos circundantes.

PET-TC

Não recomendada para rastreamento de rotina; utilizada principalmente para avaliar metástase tumoral à distância.`,
    prevention: `1. Rastreamento

População de risco médio

Para indivíduos com idade entre 50 e 75 anos, recomendam-se pesquisa anual de sangue oculto nas fezes, teste fecal multialvo a cada 3 anos e colonoscopia a cada 5–10 anos.

População de alto risco

Indivíduos de alto risco são orientados a realizar colonoscopia a cada 5 anos a partir dos 40 anos ou 10 anos antes da idade mais jovem de diagnóstico na família.

Indivíduos que atendam a um ou mais critérios de alto risco são classificados como de alto risco:

2. Hábitos de estilo de vida saudáveis

Manter uma dieta equilibrada, reduzir carnes vermelhas e carnes curadas/processadas, priorizar alimentos de origem vegetal, aumentar grãos integrais, vegetais e frutas, ajustar a dieta conforme a função intestinal e limitar o álcool.

Manter um estilo de vida saudável com exercícios regulares, peso corporal adequado, horários regulares de sono/vigília e cessação do tabagismo.

Minimizar a exposição a carcinógenos ambientais químicos, físicos e biológicos.

Manter uma mentalidade otimista e bem-estar psicossocial saudável.`,
    scientific_basis: `A interpretação do painel de câncer colorretal faz referência a um estudo de 2021 publicado na Nature Genetics conduzido em populações japonesa e europeia.

O estudo realizou inicialmente um GWAS abrangendo 220 fenótipos (doenças, biomarcadores, uso de medicamentos) em 179.000 amostras do BioBank Japan, seguido de uma metanálise incorporando UK Biobank e FinnGen, totalizando 628.000 amostras. Para o câncer colorretal, 34 SNPs mostraram associação significativa, podendo influenciar a suscetibilidade genética.`,
  },
  gastric_cancer: {
    etiology: `O câncer gástrico resulta de múltiplos fatores em interação, mais comumente infecção por Helicobacter pylori, lesões pré-cancerosas, predisposição genética e fatores ambientais/alimentares.

Fatores genéticos

O histórico familiar é um importante fator de risco; parentes de primeiro grau de pacientes com câncer gástrico têm um risco 2–3 vezes maior do que a população geral. Estudos de GWAS identificaram múltiplas variantes de suscetibilidade em genes como PLCE1.

Fatores ambientais

Vegetais em conserva, alimentos curados/defumados, alimentos mofados e ingestão excessiva de sal aumentam o risco de câncer gástrico. Regiões de rocha vulcânica, solos ricos em turfa, excesso de nitratos na água/solo, desequilíbrios de oligoelementos e contaminação química também elevam direta ou indiretamente o risco.

Fatores infecciosos

O Helicobacter pylori compartilha características epidemiológicas com o câncer gástrico e é atualmente classificado como carcinógeno do Grupo I.

O histórico genético confere suscetibilidade em vez de causar diretamente a doença; o câncer gástrico normalmente surge de múltiplas alterações genéticas atuando em conjunto com fatores ambientais.`,
    symptoms: `Pacientes com câncer gástrico precoce geralmente não apresentam sintomas específicos, embora aqueles com lesões pré-cancerosas (úlceras gástricas) possam apresentar pirose, dispepsia ou dor epigástrica.

1. Sintomas precoces

80% dos pacientes com câncer gástrico precoce são assintomáticos; alguns apresentam distensão leve, indigestão ou desconforto epigástrico, frequentemente confundidos com gastrite comum.

2. Sintomas intermediários

A dor epigástrica é mais comum, acompanhada em alguns pacientes por anemia, anorexia e massa palpável no abdome superior. A dor é tipicamente irregular e não relacionada às refeições, localizada principalmente no quadrante superior esquerdo, embora a dor associada a úlcera possa estar relacionada às refeições.

3. Sintomas avançados

A dor epigástrica intensifica-se, acompanhada de hematêmese, melena e caquexia. Sangramentos menores manifestam-se como melena, enquanto sangramentos intensos causam vômitos com sangue vivo. A maioria dos pacientes em estágio avançado apresenta perda de peso.`,
    diagnosis: `A gastroscopia é a modalidade diagnóstica mais definitiva para o câncer gástrico, e a biópsia de tecido gástrico é o padrão-ouro. Os pacientes devem fazer jejum de 8–12 horas e abster-se de água por 2 horas antes da gastroscopia.

1. Exames laboratoriais

(1) Trio do Câncer Gástrico Precoce

Painel não invasivo e seguro que mede pepsinogênio I sérico (PG I), pepsinogênio II (PG II) e gastrina-17 (G-17) para refletir a atrofia da mucosa gástrica e auxiliar na estratificação de risco.

(2) Marcadores tumorais séricos

CEA, CA19-9, CA724 e CA125 oferecem valor clínico para o diagnóstico e o acompanhamento pós-operatório.

(3) Exames de rotina de sangue e fezes

A anemia é comum; melena ou sangue oculto positivo nas fezes sugere sangramento gastrointestinal ativo.

(4) Pesquisa de Helicobacter pylori

Testes respiratórios com ureia marcada com 13C/14C detectam infecção por H. pylori, um importante fator causal.

2. Exames de imagem

(1) Radiografia contrastada com bário

Valor limitado no câncer gástrico precoce e dificuldade em distinguir lesões benignas de malignas.

(2) Ultrassonografia endoscópica (EUS)

Utiliza um endoscópio equipado com ultrassom no interior do estômago para avaliar a profundidade de invasão tumoral dentro e além da parede gástrica.

(3) Tomografia computadorizada (TC)

Avalia a extensão da doença, metástase linfonodal regional e metástase à distância.

(4) PET-TC

Utilizada quando há suspeita de metástase sistêmica para detectar lesões à distância e avaliar a malignidade de massas anormais, embora tenha custo elevado.`,
    prevention: `1. Dieta equilibrada

Melhorar a estrutura alimentar aumentando a ingestão de vegetais, frutas, leguminosas, leite, peixe fresco, carne e ovos; alho e chá verde são incentivados.

2. Modificar hábitos alimentares inadequados

Evitar compulsão alimentar e refeições irregulares; evitar comer muito rápido, alimentos excessivamente quentes ou duros; limitar alimentos defumados/em conserva e alta ingestão de sal; minimizar destilados fortes e evitar alimentos mofados.

3. Cessação do tabagismo

O tabagismo é um fator de risco para múltiplos cânceres; a cessação precoce ajuda a prevenir neoplasias malignas.

4. Tratar condições pré-cancerosas

Tratar ativamente úlceras gástricas, gastrite crônica e infecção por Helicobacter pylori.`,
    scientific_basis: `A carcinogênese gástrica é um processo multifatorial e em múltiplas etapas que envolve sexo, idade, dieta, tabagismo e infecção por H. pylori. A herdabilidade do câncer gástrico é de aproximadamente 22%, ressaltando o papel fundamental dos fatores genéticos.

Estudos recentes de GWAS identificaram múltiplos loci polimórficos no gene PLCE1 associados ao câncer gástrico, nos quais diferentes genótipos podem modular o risco da doença.`,
  },
  esophageal_cancer: {
    etiology: `A etiologia exata do câncer de esôfago permanece incerta e reflete a ação combinada de fatores genéticos e ambientais.

Fatores genéticos

O histórico familiar está fortemente correlacionado ao risco de câncer de esôfago. Estudos de GWAS identificaram múltiplos loci de suscetibilidade, como polimorfismos de nucleotídeo único nos genes ADH, CHEK2 e PTPN2.

Fatores ambientais

Irritação físico-química crônica da mucosa esofágica causada por tabagismo prolongado, consumo de álcool e alimentos grosseiros ou escaldantes; inflamação decorrente da doença do refluxo gastroesofágico (DRGE) ou divertículos esofágicos; deficiências de vitaminas (A, B, C, E, folato) e oligoelementos (zinco, selênio, molibdênio); e exposição a nitrosaminas e micotoxinas elevam o risco.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença geralmente se desenvolve a partir de múltiplas variantes genéticas interagindo com exposições ambientais.`,
    symptoms: `1. Sintomas precoces

Os sintomas precoces são tipicamente sutis, incluindo desconforto retroesternal, sensação de queimação, dor em pontada ou repuxamento, passagem lenta dos alimentos, retenção ou leve sensação de engasgo; casos leves podem ser assintomáticos.

2. Sintomas intermediários e avançados

Disfagia progressiva

O sintoma característico da doença em estágio intermediário/avançado, progredindo da dificuldade para engolir alimentos sólidos até a incapacidade de engolir líquidos.

Regurgitação alimentar

A dilatação esofágica proximal e a retenção acima da obstrução causam regurgitação de muco, alimentos não digeridos, sangue ou tecido necrótico.

Odinofagia (dor ao engolir)

Causada por erosão esofágica, ulceração ou esofagite proximal, agravada por alimentos quentes ou ácidos, irradiando para o pescoço, escápula, tórax anterior ou dorso.

Sintomas por envolvimento de órgãos adjacentes

A compressão do nervo laríngeo recorrente causa rouquidão e tosse com engasgos; a invasão do nervo frênico causa soluços; a metástase hepática causa icterícia; a metástase óssea causa dor; a invasão traqueal/brônquica pode causar fístula traqueoesofágica, abscesso mediastinal, pneumonia ou abscesso pulmonar; a invasão aórtica pode levar a hemorragia fatal.`,
    diagnosis: `Atenção médica imediata é necessária ao sentir sensação de engasgo, sensação de corpo estranho ao engolir, dor retroesternal, disfagia progressiva ou perda de peso acentuada.

1. Endoscopia

Endoscopia convencional com fibra óptica de luz branca

O câncer de esôfago precoce pode apresentar-se como áreas eritematosas, erosões, placas, nódulos ou espessamento mucoso focal, que podem ser atípicos e passar despercebidos; lesões intermediárias/avançadas aparecem como massas nodulares ou em couve-flor com congestão mucosa, edema, ulceração e estreitamento luminal.

Cromoendoscopia

A aplicação de corantes na luz esofágica cria contraste nítido entre as lesões e a mucosa normal, melhorando a detecção precoce.

Ultrassonografia endoscópica (EUS)

Visualiza claramente a desestruturação das camadas da parede esofágica, a profundidade de invasão e o envolvimento dos tecidos adjacentes, com alta sensibilidade para metástase linfonodal regional; deve ser combinada com outros exames de imagem para avaliar metástase à distância.

Broncoscopia com fibra óptica

Indicada quando a TC mostra lesões do esôfago torácico superior/médio ou cervical intimamente adjacentes à traqueia membranosa ou ao brônquio principal esquerdo.

2. Exames de imagem

TC

Mostra claramente as relações anatômicas com os órgãos mediastinais adjacentes, invasão extramural e metástases.

Estudo contrastado do trato gastrointestinal superior

Visualiza intuitivamente a localização e a extensão do tumor primário, embora não consiga avaliar a profundidade de invasão nem a metástase linfonodal regional.

RM

Fornece informações suplementares valiosas quando a TC não consegue esclarecer invasão limítrofe da traqueia/brônquio ou da adventícia aórtica, e auxilia na detecção de metástases hepáticas, cerebrais ou ósseas conforme indicação clínica.

PET-TC

Detecta lesões primárias e metástases à distância, auxiliando nas principais decisões clínicas.

Ultrassonografia superficial de rotina

Avalia principalmente linfonodos cervicais/supraclaviculares bilaterais e metástases hepáticas.`,
    prevention: `1. Rastreamento precoce

1) População de alto risco

Idade ≥45 anos mais qualquer um dos seguintes critérios:

① Residência de longa data em áreas de alta incidência (incidência padronizada por idade >15/100.000 para alta incidência; >50/100.000 para incidência ultra-alta).

② Histórico familiar de primeiro grau de câncer de esôfago.

③ Condições ou lesões pré-cancerosas esofágicas, principalmente displasia epitelial escamosa e displasia relacionada ao esôfago de Barrett.

④ Hábitos de estilo de vida como tabagismo, etilismo ou consumo de alimentos escaldantes.

2) Faixa etária recomendada

Iniciar o rastreamento aos 45 anos e descontinuar aos 75 anos ou quando a expectativa de vida for <5 anos.

3) Métodos de rastreamento recomendados

Rastreamento inicial pré-endoscópico utilizando novos coletores celulares esofágicos; cromoendoscopia com Lugol ou imagem de banda estreita (NBI) é preferível para inspeção sistemática de toda a mucosa esofágica (endoscopia de luz branca se indisponível; endoscopia com magnificação quando viável).

2. Manejo ativo de lesões pré-cancerosas

Tratar prontamente hiperplasia epitelial esofágica, esofagite, pólipos e divertículos.

3. Cessação do tabagismo

Carcinógenos do tabaco transportados por alimentos ou saliva e radicais livres na fumaça danificam diretamente as células esofágicas.

4. Evitar álcool em excesso

O álcool — especialmente destilados de alto teor alcoólico — irrita e danifica repetidamente a mucosa esofágica.

5. Melhorar os hábitos alimentares

Armazenar os alimentos adequadamente para evitar contaminação por mofo e micotoxinas.

Minimizar vegetais em conserva, chucrute e frituras ricas em benzopirenos e nitrosaminas.

Evitar comer rápido demais ou consumir alimentos excessivamente quentes.

Comer até 70%–80% da saciedade para reduzir a pressão intra-abdominal e a irritação por refluxo ácido.

6. Consumir frutas e vegetais frescos

Garantir ingestão adequada de vitaminas, oligoelementos, fibras alimentares e cálcio dietético.

7. Controle de peso

Praticar exercícios regularmente e manter peso corporal saudável; a obesidade abdominal aumenta o refluxo e a irritação crônica da cárdia.`,
    scientific_basis: `A interpretação do painel de câncer de esôfago faz referência a um estudo de 2012 em população chinesa publicado na Nature Genetics.

Após um GWAS inicial de 2.031 casos de carcinoma espinocelular de esôfago (ESCC) e 2.044 controles e validação em 8.092 casos e 8.620 controles, 9 SNPs específicos mostraram associação significativa com ESCC, juntamente com 8 SNPs demonstrando interação significativa gene–álcool, provavelmente afetando a suscetibilidade por meio da diferenciação celular, apoptose e regulação imune.

A análise de interação gene–ambiente revelou que, como a álcool desidrogenase converte etanol em acetaldeído carcinogênico e a aldeído desidrogenase o desintoxica, indivíduos portadores simultaneamente de genótipos de metabolização rápida de etanol e metabolização lenta de acetaldeído enfrentam o maior risco.`,
  },
  liver_cancer: {
    etiology: `A etiologia do câncer de fígado é complexa, envolvendo interações entre fatores genéticos e ambientais.

Fatores genéticos

Variantes genéticas em múltiplos genes estão ligadas ao câncer de fígado. Portadores do vírus da hepatite B (HBV) com histórico familiar de câncer de fígado têm risco 2,4 vezes maior, subindo para 5,55 vezes quando dois ou mais parentes são afetados.

Fatores ambientais

Obesidade, consumo de álcool, tabagismo, fatores alimentares (alimentos mofados ou em conserva), infecção por HBV e pelo vírus da hepatite C (HCV) e doenças hepáticas crônicas (cirrose, hepatite, esteatose hepática) aumentam o risco de câncer de fígado.

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer de fígado tipicamente resulta de múltiplas alterações genéticas interagindo com exposições ambientais.`,
    symptoms: `O câncer de fígado precoce geralmente é assintomático; manifestações posteriores podem incluir dor na região hepática, sintomas gastrointestinais, febre, hepatomegalia, icterícia e ascite.

Dor na região hepática

Tipicamente dor persistente surda, contínua ou em pontada no quadrante superior direito ou mesogástrio superior, agravando-se à noite ou após esforço.

Sintomas gastrointestinais

Perda de apetite, distensão abdominal, náuseas, vômitos e diarreia.`,
    diagnosis: `Sintomas típicos como dor hepática frequentemente indicam câncer de fígado avançado; portanto, indivíduos de alto risco com histórico familiar devem realizar rastreamento regular.

1. Exames de imagem

(1) Ultrassonografia

A ultrassonografia convencional em escala de cinza detecta precocemente e com sensibilidade lesões hepáticas focais, distingue lesões císticas de sólidas e benignas de malignas, e avalia metástases intra-hepáticas/abdominais e invasão vascular ou biliar.

(2) Tomografia computadorizada (TC)

Exibe localização, número, tamanho do tumor e relação com órgãos adjacentes e grandes vasos, sendo crucial para avaliar a ressecabilidade e a segurança cirúrgica.

(3) Ressonância magnética (RM)

Livre de radiação, com alta resolução de tecidos moles e elevada acurácia diagnóstica, auxiliando na distinção entre tumores benignos e malignos e na avaliação de metástases.

(4) PET-TC

Um único exame avalia metástases linfonodais e em órgãos à distância, embora o custo elevado exija orientação médica individualizada.

2. Biópsia hepática

Considerada quando os exames de imagem e de sangue permanecem inconclusivos, observando-se o risco potencial de disseminação tumoral ao longo do trajeto.

3. Exames de sangue

A alfafetoproteína sérica (AFP) é um marcador fundamental para diagnóstico e monitoramento; AFP ≥400 μg/L sugere fortemente câncer de fígado após exclusão de gravidez, hepatopatia ativa, tumores de células germinativas e neoplasias malignas gastrointestinais. Marcadores adicionais incluem PIVKA-II (protrombina anormal), microRNAs livres no plasma e α-L-fucosidase.`,
    prevention: `Diferentemente das hepatites virais, as doenças hepáticas alcoólica, medicamentosa e gordurosa não são infecciosas. Os cinco tipos comuns de hepatite viral são A, B, C, D e E. A progressão da infecção viral para hepatite, cirrose e, por fim, câncer de fígado é um processo prolongado; interromper a transmissão viral reduz efetivamente o risco de câncer de fígado.

Vias de transmissão e precauções para hepatites virais:
• Hepatites A e E: Transmitidas tipicamente por via fecal–oral através de água e alimentos contaminados, especialmente frutos do mar/mariscos crus. Indivíduos infectados requerem utensílios de mesa separados e desinfecção das fezes.
• Hepatite B (HBV): Transmitida por transfusão sanguínea, contato sexual, transmissão vertical (mãe para filho), extração dentária e compartilhamento de agulhas; NÃO é transmitida por beijos, compartilhamento de refeições, apertos de mão ou gotículas respiratórias. Indivíduo infectado ≠ portador; portador ≠ paciente com doença ativa.
• Hepatite C (HCV): Transmitida pelo uso de drogas intravenosas, transmissão vertical, contato sexual, instrumentos médicos/estéticos não esterilizados e compartilhamento de lâminas de barbear; NÃO é transmitida por compartilhamento de refeições, abraços ou apertos de mão. A hepatite C tem cura.
• Hepatite D (HDV): Transmitida principalmente por transfusão sanguínea e via vertical de forma semelhante ao HBV; o HDV não ocorre de forma independente e infecta apenas indivíduos com HBV ou HCV.`,
    scientific_basis: `Os mecanismos moleculares exatos do câncer primário de fígado permanecem incompletamente compreendidos, envolvendo um processo em múltiplas etapas e multifatorial moldado pelo ambiente e pela genética. Estudos epidemiológicos e experimentais implicam HBV, HCV, aflatoxinas, água potável contaminada, álcool, cirrose, hormônios sexuais, nitrosaminas e oligoelementos. No geral, 80%–90% dos casos de câncer primário de fígado desenvolvem-se a partir de cirrose, com 3%–5% dos pacientes cirróticos progredindo para câncer de fígado anualmente.

Além disso, estudos de GWAS associaram genes como KIF1B, TRIM31 e STAT4 à suscetibilidade ao câncer de fígado.`,
  },
  kidney_cancer: {
    etiology: `A etiologia do câncer renal é complexa, resultando da interação entre fatores genéticos e ambientais.

Fatores genéticos

A maioria dos casos esporádicos de CCR surge de alterações genéticas multifatoriais, enquanto o câncer renal hereditário tipicamente segue herança autossômica dominante. Estudos de GWAS identificaram múltiplos SNPs associados ao câncer renal.

Fatores ambientais

Os fatores de risco incluem tabagismo, consumo de álcool, sexo, obesidade, hipertensão e medicamentos anti-hipertensivos, exposição crônica a substâncias químicas (tricloroetileno, amianto, hidrocarbonetos aromáticos policíclicos) e elevada exposição ao estrogênio em mulheres.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença geralmente resulta de múltiplas variantes genéticas combinadas com fatores ambientais.`,
    symptoms: `As manifestações clínicas do câncer renal são variadas, surgindo diretamente do tumor renal ou de hormônios secretados pelo tumor e metástases.

O câncer renal precoce é frequentemente assintomático. Quando a tríade clássica do carcinoma de células renais — hematúria, dor no flanco e massa abdominal — aparece em conjunto, aproximadamente 60% dos pacientes já atingiram pelo menos o estágio T3.

Sintomas relacionados a metástases: Alguns pacientes apresentam-se inicialmente com sintomas de metástases à distância, como dor óssea, fraturas patológicas, tosse, hemoptise, linfadenopatia cervical, varicocele secundária ou edema bilateral de membros inferiores.`,
    diagnosis: `Sintomas precoces são facilmente negligenciados; hematúria, massa abdominal, dor no flanco ou perda de peso inexplicada justificam avaliação imediata.

1. Exames laboratoriais

Avaliações de rotina examinam a saúde geral e a aptidão ao tratamento, incluindo exame de urina tipo I, hemograma completo, VHS, glicemia, cálcio sérico, função renal (ureia, creatinina sérica, TFGe), função hepática, LDH e fosfatase alcalina.

2. Exames de imagem

(1) Radiografia de tórax

Radiografias de tórax de rotina em incidências póstero-anterior e perfil; TC de tórax é necessária para nódulos suspeitos ou estágio clínico ≥III.

(2) Ultrassonografia

A ultrassonografia abdominal é a ferramenta inicial mais simples e comum; a ultrassonografia com contraste ajuda a diferenciar lesões renais benignas de malignas, especialmente na insuficiência renal ou alergia ao iodo.

(3) TC abdominal

Fornece diagnóstico qualitativo para a maioria dos tumores renais com alta sensibilidade e especificidade.

(4) RM

Útil para pacientes alérgicos ao contraste da TC, gestantes ou outros casos inadequados para TC, oferecendo sensibilidade e especificidade iguais ou ligeiramente superiores às da TC.

(5) PET-TC

Utilizada para detectar metástases à distância ou avaliar a resposta ao tratamento sistêmico.

(6) Cintilografia óssea com radionuclídeos

Utilizada para detectar metástases ósseas e monitorar a resposta metastática.

(7) Cintilografia renal dinâmica

Avalia com precisão a função renal bilateral e separada no pré-operatório para orientar o planejamento cirúrgico.`,
    prevention: `1. Manter hábitos saudáveis

Ter uma dieta equilibrada, evitar alimentos mofados, abandonar o tabagismo e o álcool, manter horários regulares, praticar exercícios moderadamente e manter peso normal.

2. Uso racional de medicamentos

Seguir orientação médica e evitar o uso abusivo de fármacos que causem dano renal; o uso prolongado de certos diuréticos (especialmente tiazídicos) e medicamentos anti-hipertensivos em pacientes hipertensos foi associado a maior risco de câncer renal.

3. Evitar produtos químicos tóxicos

Evitar exposição prolongada a tricloroetileno, amianto e hidrocarbonetos aromáticos policíclicos.`,
    scientific_basis: `A etiologia do câncer renal permanece incerta e está ligada à idade, sexo, tabagismo, obesidade e genética, sendo o tabagismo e a obesidade os fatores de risco mais amplamente reconhecidos. A herdabilidade do câncer renal é de aproximadamente 38%. Estudos recentes de GWAS identificaram genes incluindo VEGFA, ITPR2 e ZEB2 associados à suscetibilidade ao câncer renal.`,
  },
  bladder_cancer: {
    etiology: `O câncer de bexiga resulta dos efeitos combinados de fatores genéticos e ambientais.

Fatores genéticos

O histórico familiar de câncer de bexiga aumenta o risco: parentes de primeiro grau têm um risco 2–4 vezes maior do que indivíduos sem histórico familiar. Estudos de GWAS identificaram múltiplos genes de suscetibilidade.

Fatores ambientais

Tabagismo, exposição crônica a carcinógenos químicos (como anilina, benzidina, 2-naftilamina, 1-naftilamina), uso abusivo de medicamentos e infecções urinárias crônicas contribuem para a carcinogênese vesical.

O histórico genético confere suscetibilidade, não inevitabilidade; a maioria dos casos surge de múltiplas alterações genéticas atuando em conjunto com fatores ambientais.`,
    symptoms: `A maioria dos pacientes apresenta hematúria indolor, podendo também manifestar polaciúria, urgência miccional, disúria ou dificuldade para urinar; a invasão local ou metástase causa sintomas específicos de cada sistema.

1. Hematúria macroscópica indolor

A característica clínica marcante e o sintoma inicial na maioria dos pacientes, tipicamente intermitente, durando de dias a meses, com intervalos encurtando conforme a doença progride; o sangramento pode cessar espontaneamente ou aliviar com anti-inflamatórios.

2. Sintomas de irritação vesical

A segunda manifestação clínica mais comum.

3. Disúria ou retenção urinária

Tumores no colo vesical ou trígono, ou próximos a eles, tumores que invadem a próstata, ou grandes fragmentos de necrose tumoral/coágulos sanguíneos obstruindo o colo vesical podem causar dificuldade miccional e retenção urinária.

4. Obstrução do trato urinário superior

Tumores próximos ao óstio ureteral ou que o infiltram causam hidroureter e hidronefrose, manifestando-se com dor lombar; a obstrução prolongada ou bilateral leva a comprometimento e insuficiência renal.`,
    diagnosis: `A avaliação diagnóstica inclui exames laboratoriais de sangue/imunológicos de rotina juntamente com exame de urina especializado, cistoscopia e exames de imagem.

1. Cistoscopia

A cistoscopia com biópsia é o método mais confiável para diagnosticar o câncer de bexiga e uma ferramenta primordial para vigilância de recidiva pós-operatória, determinando número de tumores, tamanho, morfologia, localização, padrão de crescimento, alterações mucosas e grau patológico.

2. Exame de urina

Inclui exame de urina de rotina, citologia urinária, proteína da matriz nuclear 22 (NMP22) e antígeno tumoral vesical (BTA).

3. Exames de imagem

Ultrassonografia

O exame basal mais comum, cobrindo abdome, pelve, rins, ureteres, próstata, linfonodos pélvicos/retroperitoneais e fígado.

Tomografia computadorizada (TC)

A TC sem contraste e com contraste avalia a extensão da invasão tumoral e desempenha papel insubstituível no estadiamento da doença.

RM

Superior a outras modalidades para avaliar invasão do músculo detrusor e envolvimento de órgãos adjacentes.`,
    prevention: `1. Não segurar a urina

A capacidade vesical normal de um adulto é de 350–500 mL; exceder 500 mL causa dor por tensão excessiva na parede. A retenção urinária crônica sobrecarrega a musculatura vesical, enfraquece a função esfincteriana e pode levar a polaciúria, incontinência, cistite e câncer de bexiga.

2. Monitorar o aspecto da urina

Urina amarelo-clara indica bom metabolismo; urina escura e com odor forte sugere desidratação; espuma abundante pode indicar proteinúria por problemas renais; urina sanguinolenta requer avaliação médica imediata.`,
    scientific_basis: `Estudos confirmam que fatores genéticos respondem por cerca de 30% da patogênese do câncer de bexiga. Por meio de pesquisas de biologia molecular e GWAS, genes incluindo XRCC1, MYC e TERT foram associados ao câncer de bexiga, nos quais variantes polimórficas podem alterar a função gênica e o risco da doença.`,
  },
  thyroid_cancer: {
    etiology: `O câncer de tireoide desenvolve-se pela ação combinada de fatores genéticos e ambientais.

Fatores genéticos

Síndromes hereditárias como carcinoma medular de tireoide familiar, neoplasia endócrina múltipla (NEM), síndrome de Cowden (síndrome dos múltiplos hamartomas) e polipose adenomatosa familiar aumentam o risco. Polimorfismos em genes como NRG1 também estão estreitamente ligados à suscetibilidade genética.

Fatores ambientais

Exposição a altas doses de radiação por raios X, histórico de radioterapia de cabeça e pescoço, deficiência ou excesso de iodo, distúrbios tireoidianos pré-existentes (tireoidite de Hashimoto, adenoma tireoidiano), dieta/sono cronicamente irregulares, tabagismo, consumo pesado de álcool e estresse psicológico grave aumentam o risco de câncer de tireoide.

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer de tireoide tipicamente surge de múltiplas alterações genéticas combinadas com fatores ambientais.`,
    symptoms: `A maioria dos pacientes é assintomática nos estágios iniciais e recebe o diagnóstico por meio da palpação tireoidiana e ultrassonografia cervical durante exames de rotina. Os nódulos tireoidianos são majoritariamente benignos, com neoplasias malignas respondendo por 5%–10%. Os sinais típicos incluem nódulos irregulares, fixos, em crescimento, firmes e mal delimitados, progredindo para:

1. Envolvimento de estruturas adjacentes

Nódulos/tumores aumentados podem comprimir ou deslocar a traqueia e o esôfago. A invasão local da traqueia, do nervo laríngeo recorrente ou do esôfago causa hemoptise, dispneia, rouquidão e disfagia. A compressão do nervo simpático causa síndrome de Horner; a invasão do plexo cervical causa dor auricular, occipital e no ombro; a metástase linfonodal cervical apresenta-se como massas cervicais laterais.

2. Síndrome carcinoide-símile

O carcinoma medular de tireoide pode secretar calcitonina, prostaglandinas, serotonina e peptídeos intestinais vasoativos, causando diarreia, rubor facial, sudorese e outros distúrbios endócrinos.

3. Metástase à distância

A doença avançada comumente metastatiza para pulmões, fígado, cérebro, ossos e pele.`,
    diagnosis: `1. Exame físico

A palpação revela aumento da tireoide ou nódulos firmes, irregulares e mal delimitados fixados aos tecidos adjacentes — inicialmente móveis à deglutição, posteriormente fixos — e possível linfadenopatia cervical.

2. Exames laboratoriais

Exames de rotina

Hemograma completo, função hepática e renal, e cálcio, fósforo e magnésio séricos para avaliar a saúde geral.

Testes de função tireoidiana

T4, T3, FT4, FT3 e TSH séricos; o TSH é um exame de rastreamento inicial fundamental e indicador para diferenciar nódulos benignos de malignos.

Autoanticorpos tireoidianos

TgAb, TPOAb e TRAb; o TgAb auxilia na interpretação das dosagens de tireoglobulina (Tg), enquanto o TPOAb ajuda no diagnóstico em conjunto com a avaliação do carcinoma medular de tireoide.

Marcadores tumorais

Tireoglobulina (Tg), calcitonina e CEA; a Tg é uma proteína específica da tireoide crucial para monitorar doença residual pós-operatória, recidiva e metástase.

3. Exames de imagem

Ultrassonografia

O método de imagem mais comum e preferencial para diagnóstico precoce, avaliação, estadiamento preciso e tratamento oportuno, embora limitado para lesões ocultas diminutas.

Radiografia cervical

Avalia extensão retroesternal, compressão traqueal e calcificações.

Tomografia computadorizada (TC)

Avalia características benignas vs. malignas, extensão da invasão e relação com órgãos vitais e grandes vasos para planejamento cirúrgico; a TC de tórax com contraste detecta metástases pulmonares.

Cintilografia com radionuclídeos

A cintilografia tireoidiana ajuda a diferenciar nódulos benignos de malignos e a diagnosticar tecido tireoidiano ectópico; a cintilografia óssea de corpo inteiro detecta metástases ósseas.

PET/TC

Detecta metástases linfonodais cervicais mais precocemente e auxilia na avaliação de recidiva/doença residual pós-tratamento e na caracterização de nódulos.`,
    prevention: `1. Rastreamento de indivíduos de alto risco

O rastreamento de rotina não é recomendado para a população geral, mas indivíduos de alto risco com históricos médicos relevantes devem realizar rastreamento precoce por ultrassonografia.

2. Evitar exposição à radiação

Altas doses de radiação ionizante provenientes de vazamentos nucleares, explosões nucleares ou raios X aumentam o risco de câncer de tireoide.

3. Ingestão adequada de iodo

Manter uma dieta regular com ingestão equilibrada de iodo, pois tanto o excesso quanto a deficiência de iodo são fatores de risco potenciais.

4. Estilo de vida regular

Garantir sono adequado, equilíbrio entre trabalho e descanso, exercícios regulares, peso saudável e manejo do estresse, uma vez que excesso de trabalho, obesidade e estresse desregulam os sistemas endócrino e imune.`,
    scientific_basis: `A interpretação do painel de câncer de tireoide faz referência a um estudo de 2017 na Nature Communications conduzido em uma população coreana.

Os pesquisadores realizaram inicialmente um GWAS em 1.085 pacientes com câncer de tireoide e 8.884 controles, seguido de validação de eQTL e fenótipo clínico, identificando 15 SNPs associados a DTC, PTC e FTC.

Análises funcionais sugeriram que esses loci podem influenciar a suscetibilidade ao câncer de tireoide ao modular os níveis de TSH, fenótipos clínicos tumorais (tamanho, invasão, metástase) e hipotireoidismo congênito.`,
  },
  laryngeal_cancer: {
    etiology: `A etiologia do câncer de laringe permanece incerta e tipicamente resulta da ação sinérgica entre suscetibilidade genética e carcinógenos ambientais.

Fatores genéticos

Estudos de genética molecular selecionaram genes candidatos à suscetibilidade ao câncer de laringe. Por exemplo, o CYP1B1 regula o metabolismo de carcinógenos como hidrocarbonetos aromáticos policíclicos e aminas heterocíclicas, ativando-os em metabólitos citotóxicos e intermediários reativos ao DNA, o que pode estar na base da suscetibilidade tumoral.

Fatores ambientais

A exposição prolongada a radionuclídeos (rádio, urânio, radônio), poeiras industriais (amianto), agentes alquilantes (gás mostarda), carcinógenos do tabaco (benzopireno) e irritação crônica pelo álcool eleva grandemente o risco. Infecção por HPV, deficiências de oligoelementos e distúrbios do metabolismo de hormônios sexuais (níveis elevados de andrógenos) também podem aumentar a incidência.

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer de laringe geralmente se desenvolve por meio de múltiplas alterações genéticas sob influências ambientais.`,
    symptoms: `Os sintomas variam dependendo do subsítio anatômico da laringe e comumente incluem rouquidão, desconforto ao engolir, dor de garganta, tosse, dispneia e disfagia.

1. Rouquidão

Apresentação típica do câncer de laringe — especialmente do câncer glótico (prega vocal) — e também ocorre quando tumores supraglóticos ou subglóticos se estendem até a glote.

2. Desconforto na garganta, sensação de corpo estranho e tosse

Tumores das vias aéreas superiores irritam a mucosa normal, causando desconforto na garganta, sensação de corpo estranho e tosse irritativa.

3. Dor

A invasão tecidual profunda ou ulceração superficial com infecção causa dor; o câncer de laringe avançado pode causar otalgia reflexa (dor de ouvido) persistente.

4. Escarro com estrias de sangue ou hemoptise

Ocorre quando vasos sanguíneos são invadidos ou o tumor ulcera.

5. Engasgos ao comer

A invasão direta da articulação cricoaritenoidea, do nervo laríngeo recorrente ou dos músculos intrínsecos da laringe prejudica a mobilidade, enquanto tumores epiglóticos desorganizam os músculos coordenados da deglutição.

6. Dispneia

Tumores glóticos estreitam o espaço da via aérea; grandes tumores supraglóticos/subglóticos ou abdução restrita das pregas vocais por invasão nervosa/articular agravam a dificuldade respiratória.

7. Disfagia

Mais comum no câncer supraglótico avançado que invade o seio piriforme ou a entrada esofágica, frequentemente acompanhada de engasgos.

8. Massa cervical

Os tumores podem ultrapassar a laringe para invadir músculos pré-laríngeos ou a tireoide, e tumores avançados altamente malignos podem ulcerar através da pele.`,
    diagnosis: `Pacientes com sensação de corpo estranho faríngeo ou desconforto ao engolir devem procurar avaliação imediata.

1. Exame físico

Palpação cervical: avalia contorno e mobilidade laríngea, sensibilidade dolorosa, massas de partes moles cervicais anteriores/tireoide, linfadenopatia cervical e abaulamento do espaço pré-epiglótico.

2. Exames de imagem

Radiografia

Avalia a extensão e as características das lesões laríngeas.

TC de laringe

Define a extensão da invasão tumoral, alterações estruturais, invasão de tecidos adjacentes e metástase linfonodal cervical.

RM

Avalia localização, tamanho, extensão do tumor, linfonodos cervicais e envolvimento vascular/de partes moles para estadiamento e prognóstico.

PET-TC

Indicada para recidiva ou suspeita de metástase à distância para identificar lesões sincrônicas/metastáticas e caracterizar massas.

3. Exame anatomopatológico

A laringoscopia indireta ou com fibra óptica obtém tecido de biópsia para confirmação histológica enquanto avalia a mobilidade ou fixação das pregas vocais.`,
    prevention: `1. Estilo de vida saudável

Manter uma mentalidade positiva, abandonar o tabagismo e limitar o álcool, garantir sono suficiente e praticar exercícios regularmente.

2. Evitar carcinógenos

Trabalhadores expostos a poeira de amianto ou raios X devem usar máscaras protetoras e vestimentas de blindagem contra radiação.

3. Cuidados vocais

Usar a voz de forma racional, evitar gritar quando estiver rouco e tratar ativamente condições laringofaríngeas crônicas.

4. Vacinação contra HPV

As vacinas quadrivalente e nonavalente contra o HPV ajudam a prevenir infecções por HPV associadas aos cânceres de laringe, pênis e ânus e reduzem a transmissão entre parceiros.`,
    scientific_basis: `Uma equipe de pesquisa da Jiangsu Province Academy of Traditional Chinese Medicine publicou um estudo na Medical Science Monitor recrutando 300 pacientes chineses Han com câncer de laringe e 300 controles saudáveis para investigar polimorfismos do gene CYP1B1 e suscetibilidade.

Dois SNPs em CYP1B1 (rs1056827 e rs1056836) mostraram diferenças de distribuição estatisticamente significativas entre casos e controles: portadores de rs1056827-T apresentaram risco significativamente maior do que portadores de G, enquanto portadores de rs1056836-G apresentaram risco significativamente menor do que portadores de C. Além disso, rs1056827 atuou sinergicamente com o tabagismo ou o consumo de álcool para aumentar o risco de câncer de laringe.`,
  },
  oral_cancer: {
    etiology: `A etiologia do câncer bucal é complexa e resulta da ação combinada de fatores genéticos e ambientais.

Fatores genéticos

Estudos de GWAS identificaram múltiplos genes de suscetibilidade ligados ao câncer bucal, incluindo SNPs em TNXB e HLA-B.

Fatores ambientais

Tabagismo frequente, consumo de álcool e mastigação de noz de betel causam inflamação crônica da mucosa e trauma mecânico, elevando o risco de câncer bucal. Radiação nuclear, poluição atmosférica, fuligem de carvão e irritação por fibras têxteis são fatores de risco adicionais.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença tipicamente surge de múltiplas alterações genéticas interagindo com exposições ambientais.`,
    symptoms: `1. Úlceras que não cicatrizam

Os sintomas clássicos do câncer bucal incluem úlceras bucais que não cicatrizam ou recorrem com infecção por mais de 4 semanas.

2. Massas de crescimento rápido

Massas bucais persistentes que crescem rapidamente, não regridem após tratamento ou tendem a ulcerar.

3. Manchas de cor na mucosa (leucoplasia/eritroplasia)

Placas brancas ásperas (leucoplasia) com enduração, infiltração, elevação ou tecido de granulação granular representam lesões pré-cancerosas típicas.

4. Trismo (limitação da abertura bucal)

Se não relacionado a patologia da articulação temporomandibular, o trismo pode indicar câncer maxilar posterior invadindo os músculos mastigatórios, câncer de base de língua, câncer de ramo mandibular ou tumores profundos da fossa pterigopalatina.

5. Amolecimento dentário

Amolecimento simultâneo, indolor e inexplicado de múltiplos dentes justifica suspeita de câncer bucal.

6. Paralisia facial inexplicada e dormência no lábio inferior

Neoplasias malignas da parótida podem lesar o nervo facial causando assimetria facial, enquanto o câncer mandibular afeta inicialmente o nervo alveolar inferior, causando dormência unilateral do lábio inferior.`,
    diagnosis: `Avaliação médica imediata é recomendada caso ocorra desconforto bucal anormal.

1. Exame físico

Inspeção e palpação minuciosas da língua, gengiva, palato, mucosa jugal e assoalho da boca para avaliar localização, formato, tamanho, consistência, mobilidade, envolvimento adjacente e sensibilidade dolorosa do tumor.

2. Exames laboratoriais

Marcadores tumorais e testes bioquímicos/imunológicos sanguíneos; o exame histopatológico (biópsia por congelação e em parafina) é o padrão-ouro diagnóstico.

3. Exames de imagem

Radiografia, ultrassonografia, TC, RM, cintilografia com radionuclídeos, angiografia por subtração digital (DSA) e PET-TC definem localização, tamanho, extensão e provável natureza do tumor.`,
    prevention: `1. Eliminar ou reduzir carcinógenos

Abandonar o tabagismo e o álcool, evitar mastigar noz de betel, manter uma dieta equilibrada rica em grãos integrais e refinados e evitar alimentos excessivamente quentes, duros ou irritantes.

2. Manter a higiene bucal

Escovar os dentes de manhã e à noite, enxaguar a boca após as refeições, eliminar irritação crônica da mucosa e substituir prontamente próteses mal adaptadas ou tratar raízes e coroas residuais.

3. Manter o bem-estar emocional

Estresse psicológico crônico e depressão podem desregular a homeostase sistêmica; manter uma atitude otimista.`,
    scientific_basis: `A interpretação do painel de câncer bucal faz referência a um estudo de 2023 no International Journal of Molecular Sciences que conduziu um GWAS em uma população taiwanesa (1.529 casos e 44.572 controles), identificando múltiplos genes de suscetibilidade significativamente associados ao câncer bucal, como HLA-B e CFB, cujas variantes polimórficas podem modular o risco individual.`,
  },
  cll: {
    etiology: `A etiologia da LLC permanece incompletamente compreendida, embora pesquisas atuais impliquem fatores genéticos e ambientais.

Fatores genéticos

A LLC apresenta forte agregação familiar: parentes de primeiro grau de pacientes com LLC têm um risco 7,52 vezes maior do que a população geral e tendem a desenvolver a doença em idades mais jovens, destacando uma contribuição genética substancial.

Fatores ambientais

Nenhum fator de risco ambiental isolado independente foi definitivamente estabelecido, embora maior incidência em certas áreas rurais sugira exposições agrícolas/pecuárias, e taxas elevadas tenham sido observadas com exposição prolongada a radiação eletromagnética ou produtos químicos removedores de ferrugem.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença geralmente resulta de múltiplas alterações genéticas combinadas com fatores ambientais.`,
    symptoms: `A LLC precoce é frequentemente assintomática, sendo muitas vezes descoberta incidentalmente por linfadenopatia indolor ou linfocitose inexplicada. Pode ocorrer fadiga inespecífica; a doença progressiva caracteriza-se por linfadenopatia generalizada, esplenomegalia, perda de peso, infecções recorrentes, sangramentos e anemia, frequentemente complicada por comorbidades cardiopulmonares ou cerebrovasculares crônicas em pacientes idosos.

Linfadenopatia

Presente ao diagnóstico em 80% dos pacientes; tipicamente generalizada, leve a moderada (ocasionalmente volumosa), indolor, elástica, não aderida à pele, envolvendo comumente linfonodos cervicais, supraclaviculares, axilares e inguinais.

Hepatoesplenomegalia

Metade dos pacientes apresenta esplenomegalia leve a moderada com plenitude abdominal (podendo atingir a pelve em estágios avançados, com risco de infarto ou ruptura esplênica); hepatomegalia por infiltração tumoral é menos comum.

Anemia e sangramento

A progressão da doença causa anemia ou trombocitopenia com os sintomas correspondentes.`,
    diagnosis: `Avaliação hematológica imediata é recomendada diante de febre, anemia, sangramento, dor óssea, hepatoesplenomegalia ou linfadenopatia.

1. Hemograma periférico

Caracterizado por linfocitose persistente com contagem absoluta de linfócitos B no sangue periférico ≥5×10^9/L por pelo menos 3 meses; as células leucêmicas assemelham-se a pequenos linfócitos maduros com citoplasma escasso e cromatina condensada.

2. Exame da medula óssea

Medula acentuada ou extremamente hipercelular com ≥40% de linfócitos (predominantemente maduros), acompanhada de supressão das séries eritroide, mieloide e megacariocítica (hiperplasia eritroide compensatória se houver hemólise).

3. Imunofenotipagem

A imunofenotipagem por citometria de fluxo é essencial para o diagnóstico, estratificação prognóstica e avaliação de resposta, demonstrando expressão monoclonal de marcadores de superfície de células B.`,
    prevention: `Como a etiologia da LLC não é clara, nenhuma medida preventiva específica garante proteção, embora minimizar a exposição a fatores de risco conhecidos reduza a ocorrência.

1. Evitar radiação ionizante

Minimizar a exposição a raios X, raios gama e outras radiações ionizantes.

2. Evitar produtos químicos tóxicos

Evitar benzeno e solventes orgânicos contendo benzeno, bem como pesticidas, formaldeído, nitrosaminas e cloranfenicol.

3. Estilo de vida saudável

Praticar exercícios regularmente, fortalecer a imunidade, prevenir infecções, parar de fumar precocemente e manter horários regulares de sono.

4. Exames periódicos

Indivíduos de alto risco devem realizar exames físicos periódicos para detecção e tratamento precoces.`,
    scientific_basis: `Em setembro de 2004, Goldin LR et al., do U.S. National Cancer Institute, publicaram um estudo marcante na Blood analisando 5.918 pacientes com LLC, 11.778 controles saudáveis e seus parentes de primeiro grau do Swedish Family-Cancer Database, encontrando um risco 7,52 vezes maior de LLC entre parentes de primeiro grau.

Maior predominância masculina e menor incidência em populações asiáticas em comparação com populações ocidentais reforçam ainda mais o envolvimento genético. Estudos de GWAS identificaram IRF8, POT1 e LEF1 como genes de suscetibilidade para LLC.`,
  },
  lymphoma: {
    etiology: `Embora a etiologia exata do linfoma permaneça incerta, as evidências atuais indicam que ele resulta da combinação de fatores genéticos, infecciosos e ambientais.

Fatores genéticos

O histórico familiar aumenta o risco: indivíduos com um parente de primeiro grau (pai, mãe, irmão ou filho) afetado por linfoma têm um risco 3 vezes maior de linfoma não Hodgkin. Variantes genéticas específicas também conferem suscetibilidade.

Infecções bacterianas ou virais

Infecções por Helicobacter pylori, herpesvírus humanos, HIV, vírus Epstein–Barr (EBV), HPV e vírus do sarampo estão estreitamente associadas ao linfoma.

Fatores ambientais

Tabagismo, tinturas de cabelo, exposição crônica a pesticidas e herbicidas e desregulação imune aumentam o risco.

O histórico genético confere suscetibilidade, não inevitabilidade; o linfoma tipicamente se desenvolve por meio de múltiplas alterações genéticas atuando com fatores ambientais.`,
    symptoms: `O linfoma pode originar-se em qualquer órgão ou tecido e é amplamente dividido em formas nodais e extranodais, apresentando-se mais comumente como linfadenopatia progressiva indolor.

1. Sintomas locais

Dependem dos locais primário e envolvidos: tipicamente aumento indolor e progressivo de linfonodos cervicais ou supraclaviculares; o envolvimento de órgãos pode causar tosse, aperto no peito, dispneia, diarreia, disfagia ou hematoquezia.

2. Sintomas sistêmicos

Frequentemente incluem febre (persistente ou intermitente/periódica), sudorese noturna, perda de peso, prurido, fadiga e emagrecimento.`,
    diagnosis: `Classificado patologicamente em linfoma de Hodgkin (menos comum, envolvendo tipicamente linfonodos superficiais cervicais/supraclaviculares seguidos de linfonodos mediastinais, retroperitoneais e axilares) e linfoma não Hodgkin (mais comum, afetando linfonodos, tonsilas, baço, medula óssea ou qualquer sítio).

1. Exame físico

Avalia o estado geral com palpação cuidadosa de todas as cadeias linfonodais, tamanho do fígado/baço e sinais associados.

2. Exames laboratoriais

Hemograma completo, função hepática/renal, LDH, β2-microglobulina, VHS, sorologia para HBV/HCV, aspirado/biópsia de medula óssea e rastreamento infeccioso incluindo HIV.

3. Exames de imagem

TC, RM, PET-TC, ultrassonografia e endoscopia.

4. Exame anatomopatológico

A biópsia histopatológica é o método diagnóstico principal e o único meio definitivo para confirmar o linfoma.`,
    prevention: `Como a etiologia do linfoma não é totalmente elucidada, a redução de risco baseia-se em medidas preventivas direcionadas.

1. Reduzir infecções bacterianas e virais

O HIV é um importante fator de risco; infecções por EBV e HPV também estão ligadas a subtipos específicos de linfoma.

2. Evitar exposições tóxicas

Minimizar o uso de tinturas de cabelo (associadas ao linfoma não Hodgkin) e adotar medidas de proteção durante o trabalho agrícola para evitar exposição crônica a pesticidas e herbicidas.

3. Fortalecer a imunidade

Manter rotinas regulares, dietas nutritivas e equilibradas e exercícios regulares.`,
    scientific_basis: `Estudos de GWAS identificaram polimorfismos de suscetibilidade em genes incluindo LPP, TCF3 e CXCR5. Por exemplo, TCF3 codifica um fator de transcrição crítico para a linfopoiese e o desenvolvimento de células B/T; variantes que reduzem a atividade dessa proteína estão ligadas a neoplasias linfoides.`,
  },
  multiple_myeloma: {
    etiology: `O mieloma múltiplo apresenta uma etiologia complexa envolvendo fatores genéticos e ambientais.

Fatores genéticos

O histórico familiar eleva significativamente o risco. Estudos de GWAS associaram polimorfismos em WAC, LRP1B e ELL2 à suscetibilidade ao mieloma múltiplo.

Fatores ambientais

Exposição prolongada a pesticidas/inseticidas, tabagismo, consumo de álcool, obesidade, certos medicamentos e infecções bacterianas ou virais aumentam o risco de MM.

O histórico genético confere suscetibilidade, não inevitabilidade; o MM geralmente se desenvolve por meio de múltiplas alterações genéticas sob influências ambientais.`,
    symptoms: `O MM precoce é frequentemente assintomático, exceto por VHS elevado, anemia e proteinúria, levando a diagnóstico tardio ou perdido. Estágios posteriores comumente apresentam lesão de órgãos-alvo relacionada ao mieloma ('CRAB') e amiloidose:

1. C (Elevação do cálcio — Hipercalcemia)

A destruição óssea osteolítica libera cálcio na corrente sanguínea, ocorrendo em 30%–40% dos pacientes com MM.

2. R (Insuficiência renal)

Paraproteínas anormais, desidratação e hipercalcemia lesam os rins; cerca de 50% apresentam redução da depuração de creatinina e 20%–40% desenvolvem insuficiência renal.

3. A (Anemia)

Infiltração medular, citocinas inibitórias (IL-6, IL-1) e redução da eritropoietina por lesão renal causam anemia em aproximadamente dois terços dos pacientes.

4. B (Doença óssea — Dor óssea)

75% dos pacientes apresentam dor óssea progressiva (mais comumente lombalgia); radiografias mostram lesões osteolíticas e osteoporose generalizada, com fraturas patológicas mais comuns na coluna vertebral e nas costelas.`,
    diagnosis: `Suspeita de MM requer avaliação médica imediata combinando história clínica, achados físicos e exames diagnósticos.

1. Exame físico

Avalia linfadenopatia superficial, macroglossia e dor à palpação vertebral na coluna.

2. Exames laboratoriais

Exames de sangue

Hemograma completo, função hepática/renal (albumina, LDH), eletrólitos (cálcio), coagulação, eletroforese de proteínas séricas (proteína M), imunofixação eletroforética, imunoglobulinas quantitativas, β2-microglobulina, cadeias leves livres séricas, PCR e esfregaço de sangue periférico (além de enzimas cardíacas, BNP e NT-proBNP em caso de suspeita de envolvimento cardíaco).

Exames de urina

Exame de urina de rotina, cadeias leves em urina de 24 horas, eletroforese de proteínas urinárias e imunofixação urinária.

Exames da medula óssea

Contagem diferencial em esfregaço de aspirado de medula óssea e biópsia de medula óssea com imuno-histoquímica (painel recomendado: CD19, CD20, CD38, CD56, CD138, cadeia leve lambda, cadeia leve kappa).

3. Exames de imagem

Radiografias de inventário ósseo de corpo inteiro (crânio, pelve, fêmures, úmeros, coluna torácica/lombar/cervical), TC/RM de corpo inteiro ou regional e PET/TC.`,
    prevention: `1. Fortalecer a função imune

Ter uma dieta nutritiva, abandonar o tabagismo e o álcool, manter rotinas regulares, praticar exercícios moderadamente e manter peso normal.

2. Evitar produtos químicos tóxicos

A exposição prolongada a inseticidas potentes como clordano, carbaril, captana e DDT eleva acentuadamente o risco de MM; indivíduos expostos devem realizar rastreamento periódico.

3. Prevenir recidivas e complicações

Pacientes com destruição óssea devem exercitar-se com cautela para evitar lesões, manter ambientes limpos para prevenir infecções, garantir ingestão adequada de proteínas de alta qualidade e cuidar da saúde mental.`,
    scientific_basis: `Gabriella Andreotti et al. (U.S. National Cancer Institute) publicaram um estudo de caso–cônjuge na Leukemia & Lymphoma (2016) confirmando que o histórico familiar aumenta significativamente o risco de mieloma múltiplo. Estudos de GWAS identificaram ainda loci de suscetibilidade em ULK4, MYNN e LRRC34.`,
  },
  basal_cell_carcinoma: {
    etiology: `A etiologia do CBC não é totalmente compreendida e reflete interações entre fatores genéticos e ambientais.

Fatores genéticos

Indivíduos com histórico familiar de primeiro grau de câncer de pele de início precoce têm um risco 4,79 vezes maior de CBC. Estudos de GWAS identificaram múltiplas variantes genéticas, e síndromes hereditárias como síndrome de Rombo e síndrome do carcinoma basocelular nevoide também aumentam o risco.

Fatores ambientais

Os principais contribuintes incluem radiação ultravioleta (UV) crônica, exposição prolongada a arsênio ou radiação ionizante, albinismo, xeroderma pigmentoso, tabagismo em mulheres, transplante de órgãos, pele clara, idade avançada e cicatrizes cirúrgicas ou traumáticas.

O histórico genético confere suscetibilidade, não inevitabilidade; o CBC tipicamente se desenvolve por meio de múltiplas alterações genéticas sob exposições ambientais.`,
    symptoms: `Aproximadamente 80% das lesões de CBC ocorrem na cabeça, face e pescoço (especialmente áreas faciais proeminentes), com o restante principalmente no tronco e membros inferiores; o acometimento das mãos é raro. As lesões podem acompanhar ceratose actínica, lentigos e telangiectasias, dividindo-se em cinco subtipos clínicos:

1. Tipo nodular

Mais comum, ocorrendo na face como pequenos nódulos cinza-perolados ou cerosos que crescem lentamente e ulceram com bordas peroladas translúcidas e elevadas ('úlcera roedora'). O CBC pigmentado é uma variante com pigmentação marrom/preta.

2. Tipo superficial

Comum no tronco como uma ou mais placas eritematosas descamativas levemente infiltradas com bordas peroladas filiformes bem delimitadas, ulceração/crostas superficiais e cicatrização central atrófica lisa.

3. Tipo esclerodermiforme (esclerosante)

Raro, ocorrendo na cabeça/face como placas endurecidas cerosas branco-amareladas, planas ou levemente deprimidas, semelhantes à esclerodermia localizada, sem bordas elevadas ou ulceração.

4. Tipo cístico

Nódulos císticos translúcidos, em cúpula, de cor cinza-azulada.

5. Fibroepitelioma de Pinkus

Ocorre tipicamente no dorso como um ou mais nódulos moderadamente firmes, lisos e elevados.`,
    diagnosis: `O diagnóstico baseia-se na distribuição das lesões, características clínicas, evolução e confirmação histopatológica.

1. Inspeção visual

Examina a morfologia da lesão cutânea e sua distribuição anatômica.

2. Exames laboratoriais

Exame histopatológico

O único método definitivo para diagnosticar CBC e orientar o tratamento, utilizando biópsia excisional, incisional, por shaving ou por punch.

Imuno-histoquímica

Positiva para citoqueratinas e integrinas alfa-2/beta-1; negativa para ICAM-1, LFA-1 e VCAM-1; ocasionalmente positiva para HLA-DR; majoritariamente positiva para p53.

3. Exames de imagem e avaliação não invasiva

Dermatoscopia

Exame de imagem in vivo não invasivo que detecta telangiectasias arboriformes, estruturas em folha, microulcerações, glóbulos cinza-azulados e grandes ninhos ovoides cinza-azulados.

Microscopia confocal de reflectância (MCR) e tomografia de coerência óptica (OCT)

Exames de imagem não invasivos em tempo real que avaliam a derme superficial, a junção dermoepidérmica e a arquitetura cutânea mais profunda.

Radiografia, TC e RM auxiliam na avaliação da extensão do tumor e da profundidade de invasão.`,
    prevention: `1. Evitar exposição prolongada aos raios UV

Proteger a pele durante atividades diárias e trabalho para evitar exposição solar direta prolongada.

2. Evitar produtos químicos tóxicos

Evitar contato direto da pele com petróleo, asfalto, alcatrão, compostos de arsênio e benzopireno.

3. Minimizar radiação ionizante

Altas doses de radiação ionizante danificam a pele e induzem carcinogênese.

4. Tratar condições cutâneas crônicas

Manejar ativamente úlceras cutâneas crônicas, ceratose seborreica e cicatrizes de queimadura.`,
    scientific_basis: `Múltiplos estudos de GWAS associaram polimorfismos em KRT5, MC1R e TGM3 à suscetibilidade ao CBC. A expressão aberrante de TGM3 está implicada nos carcinomas de laringe, espinocelular de esôfago, espinocelular oral, espinocelular de cabeça e pescoço e basocelular; especificamente, TGM3 rs214782-G pode aumentar o risco de CBC.`,
  },
  glioma: {
    etiology: `A etiologia do glioma é complexa, envolvendo interações entre fatores genéticos e ambientais.

Fatores genéticos

Apenas cerca de 5% dos pacientes com glioma têm histórico familiar; a maioria é portadora de alelos de suscetibilidade. Variantes de suscetibilidade identificadas por GWAS explicam atualmente 66%–68% do risco hereditário de glioma.

Fatores ambientais

A radiação ionizante aumenta o risco de glioma, enquanto histórico de alergias/atopia foi inversamente associado ao risco.

O histórico genético confere suscetibilidade, não inevitabilidade; o glioma geralmente surge de múltiplas alterações genéticas combinadas com exposições ambientais.`,
    symptoms: `Os sintomas dependem do grau do tumor, idade do paciente, localização e velocidade de crescimento, agrupando-se principalmente em hipertensão intracraniana, déficits neurológicos e crises epilépticas (cefaleia, náuseas, vômitos, convulsões, alterações psiquiátricas, déficits de linguagem/motores/sensoriais, declínio visual, defeitos de campo visual, alteração de personalidade e perda de memória).

1. Hipertensão intracraniana

Comum no glioblastoma de crescimento rápido, apresentando-se com cefaleia, náuseas, vômitos, declínio visual e alteração da consciência.

2. Déficits neurológicos e crises epilépticas

Correlacionam-se diretamente com a localização do tumor.

3. Glioma do lobo frontal

Cefaleia, sintomas psiquiátricos, crises epilépticas generalizadas, comprometimento cognitivo, fraqueza nos membros e afasia motora.

4. Glioma do lobo temporal

Crises convulsivas ou psicomotoras, alucinações olfativas, hemianopsia homônima contralateral e déficits de linguagem.

5. Glioma do lobo parietal

Crises sensitivas generalizadas ou focais e déficits sensitivos corticais contralaterais (estereognosia, propriocepção, discriminação de dois pontos).

6. Glioma do lobo occipital

Defeitos de campo visual ou hemianopsia, às vezes precedidos por auras visuais de luzes piscantes antes das crises.`,
    diagnosis: `O diagnóstico combina achados clínicos típicos com TC de crânio e RM multimodal, confirmado por ressecção cirúrgica ou biópsia com exame histopatológico e patologia molecular (crucial para o prognóstico).

1. TC de crânio

Revela características densitométricas típicas como calcificação, hemorragia e degeneração cística.

2. RM convencional

Superior à TC para delimitar tamanho, extensão do tumor, relação com estruturas críticas, hemorragia, necrose, edema e efeito de massa.

3. RM multimodal

Inclui espectroscopia por RM (ERM), imagem ponderada em difusão (DWI) e imagem ponderada em perfusão (PWI) para avaliar função e metabolismo tumoral.

4. RM funcional (RMf)

Mapeia de forma não invasiva os córtices eloquentes da linguagem e motores no pré-operatório.

5. Imagem por tensor de difusão (DTI)

Visualiza a proximidade do tumor aos principais tratos de fibras da substância branca.

6. Exame PET

Gliomas de baixo grau geralmente apresentam atividade metabólica menor que a substância cinzenta normal, enquanto gliomas de alto grau se aproximam ou excedem a atividade da substância cinzenta.

7. Eletroencefalografia (EEG)

Recomendada no pré-operatório para pacientes com crises epilépticas para auxiliar no diagnóstico e na terapia antiepiléptica.`,
    prevention: `1. Controlar o estresse psicológico

Manter estabilidade emocional e evitar agitação, tensão e ansiedade excessivas.

2. Estilo de vida saudável

Evitar tabagismo pesado e álcool, evitar alimentos mofados/estragados e manter horários regulares de sono para garantir descanso cerebral adequado.

3. Evitar radiação

Minimizar exposição prolongada a fontes de radiação.`,
    scientific_basis: `Uma metanálise de agosto de 2017 na Nature Genetics por Beatrice S. Melin et al. examinou dados de GWAS em >12.000 pacientes com glioma e >18.000 controles saudáveis, identificando múltiplos loci de suscetibilidade em genes incluindo TERT, CDKN2B-AS1 e EGFR que modulam o risco de glioma.`,
  },
  nasopharyngeal_cancer: {
    etiology: `O CNF está associado a fatores genéticos, virais e ambientais.

Fatores genéticos

O CNF apresenta acentuada agregação étnica e familiar, com variantes genéticas do antígeno leucocitário humano (HLA) estreitamente ligadas ao desenvolvimento e à suscetibilidade da doença.

Fatores ambientais

Exposição a traços de níquel, deficiência vitamínica, desequilíbrio hormonal, alimentos em conserva/curados, etilismo pesado e tabagismo aumentam o risco de CNF.

Vírus Epstein–Barr (EBV)

O EBV (herpesvírus humano 4) desempenha um papel fundamental: tecidos de biópsia de CNF expressam mRNA ou produtos gênicos do EBV, e os pacientes apresentam altos títulos de anticorpos anti-EBV que flutuam conforme o estado da doença.

O histórico genético confere suscetibilidade, não inevitabilidade; o CNF tipicamente surge de múltiplas alterações genéticas atuando em conjunto com fatores ambientais e virais.`,
    symptoms: `1. Secreção nasal com estrias de sangue e obstrução nasal

Escarro pós-nasal com estrias de sangue (especialmente pela manhã) é um sinal precoce clássico de CNF exofítico; congestão nasal progressiva unilateral ou bilateral pode levar à respiração bucal.

2. Zumbido e perda auditiva

Tipicamente sensação unilateral de plenitude auricular, entupimento, zumbido ou perda auditiva.

3. Linfadenopatia cervical

Pode ser o primeiro sintoma, envolvendo comumente linfonodos cervicais profundos superiores unilateralmente antes de se tornar bilateral.

4. Cefaleia

Geralmente dor unilateral persistente semelhante à enxaqueca, ocasionalmente dor no vértex, occipital ou nucal.

5. Dormência facial

A compressão/invasão do nervo craniano V (trigêmeo) causa formigamento, hiperestesia, dormência ou perda sensitiva.

6. Diplopia e sintomas oculares

O envolvimento dos nervos cranianos II, III, IV ou VI ou invasão orbitária causa visão dupla, ptose palpebral e redução da acuidade visual.

7. Metástase à distância

Comumente dissemina-se para ossos, pulmões e fígado, causando dor óssea, tosse etc.`,
    diagnosis: `O diagnóstico é estabelecido em pacientes com sintomas/sinais correspondentes que atendam a qualquer um dos seguintes critérios:

Teste para EBV

Teste positivo para EBV com metástase em linfonodos cervicais mesmo quando o tumor primário ainda não é visível.

Nasofaringoscopia

A nasofaringoscopia indireta ou com fibra óptica revela elevação submucosa, massas nodulares em couve-flor, sangramento ou necrose na nasofaringe, orofaringe ou cavidade nasal.

TC, RM e PET-TC

Demonstra massas nasofaríngeas, espessamento focal ou difuso das paredes bilaterais/posterior, apagamento ou obliteração da fossa de Rosenmüller ou alta captação de FDG na PET-TC.`,
    prevention: `1. Rastreamento precoce para grupos de alto risco

Residentes de regiões de alta incidência na China (Guangdong, Guangxi, Hainan, Hong Kong, Macau, Jiangxi), indivíduos expostos a fumaça de cozinha ou tabagismo prolongado e pessoas com doença nasofaríngea crônica devem realizar rastreamento precoce com sorologia para EBV, RM e TC.

2. Prevenir infecção por EBV

Praticar boa higiene pessoal e evitar transmissão por beijos ou compartilhamento de utensílios, especialmente quando a mucosa bucal estiver lesionada.

3. Dieta equilibrada

Reduzir alimentos em conserva ricos em nitrosaminas e aumentar frutas frescas, vegetais e alimentos ricos em vitaminas.

4. Abandonar tabagismo e álcool

Evitar tabagismo pesado, álcool e fumo passivo, pois o tabagismo pode reativar o EBV latente.`,
    scientific_basis: `A interpretação faz referência a um estudo de 2010 em população chinesa na Nature Genetics que realizou um GWAS em 1.583 casos de CNF e 1.894 controles do sul da China, validado em 3.507 casos e 3.063 controles de Guangdong e Guangxi, e adicionalmente validado por teste de desequilíbrio de transmissão em 279 famílias nucleares de Guangdong, identificando múltiplos SNPs de suscetibilidade significativamente associados ao CNF.`,
  },
  melanoma: {
    etiology: `O dano ao DNA é considerado uma causa fundamental do melanoma, embora os mecanismos exatos permaneçam incertos, com fatores ambientais e genéticos desempenhando papéis-chave.

Fatores genéticos

O melanoma pode apresentar agregação familiar; ter dois ou mais parentes de primeiro grau (pais, filhos, irmãos) com melanoma aumenta acentuadamente o risco pessoal. Doenças cutâneas hereditárias raras, como o xeroderma pigmentoso, também elevam muito o risco devido à extrema sensibilidade aos raios UV.

Fatores ambientais

A radiação ultravioleta (UV) proveniente da luz solar, lâmpadas de bronzeamento e câmaras de bronzeamento artificial aumenta significativamente o risco de câncer de pele, especialmente melanoma; maior exposição solar cumulativa ao longo da vida (por exemplo, próximo ao equador ou em grandes altitudes) eleva a incidência.

O histórico genético confere suscetibilidade, não inevitabilidade; o melanoma geralmente se desenvolve por meio de múltiplas alterações genéticas sob exposições ambientais.`,
    symptoms: `O melanoma precoce frequentemente se apresenta com aumento rápido de tamanho, elevação ou alterações no formato ou na cor de um nevo pré-existente, às vezes acompanhados de prurido ou sangramento.

A transformação maligna precoce de um nevo segue a regra ABCDE:

① A — Assimetria: Uma metade da lesão pigmentada não corresponde à outra.

② B — Irregularidade das bordas: Bordas irregulares, entalhadas ou recortadas.

③ C — Variação de cor: Nevos normais têm cor uniforme, enquanto o melanoma aparece preto turvo ou mosqueado com marrom, castanho, branco, cinza, vermelho, rosa ou azul.

④ D — Diâmetro: Tamanho maior, diâmetro >6 mm.

⑤ E — Evolução: Mudanças perceptíveis ao longo de semanas ou meses recentes em tamanho, cor ou formato, ou novos sintomas como prurido, sangramento ou leve elevação.

O melanoma avançado pode desenvolver lesões satélites, úlceras que não cicatrizam e metástase em linfonodos regionais; metástases à distância causam sintomas específicos do local, como dor óssea, tosse/hemoptise (pulmão) ou déficits neurológicos (cérebro).`,
    diagnosis: `Escurecimento, aumento de tamanho, prurido ou dor em uma pinta justificam avaliação imediata em clínicas de dermatologia ou especializadas em melanoma.

1. Exame físico

A inspeção visual é o método de rastreamento precoce mais simples, combinada com inspeção e palpação da lesão primária, da área afetada e dos linfonodos regionais.

2. Exames de imagem

Ultrassonografia de linfonodos regionais, radiografia ou TC de tórax, ultrassonografia abdominal/pélvica, TC ou RM com contraste, cintilografia óssea de corpo inteiro, TC/RM cerebral com contraste e, ocasionalmente, PET-TC de corpo inteiro.

3. Exame histopatológico

Biópsia excisional, incisional ou por punch (a biópsia por shaving geralmente é evitada).

4. Exames laboratoriais

Como não existe marcador tumoral sérico específico, dosam-se hemograma completo, função hepática/renal e lactato desidrogenase (LDH) para orientar o planejamento terapêutico.`,
    prevention: `1. Rastreamento precoce

O rastreamento e o autoexame regular em populações de alto risco auxiliam na detecção precoce e melhoram os desfechos; lesões suspeitas devem ser avaliadas por especialistas em vez de autotratadas.

2. Evitar exposição solar excessiva

Evitar os horários de pico de UV (10h00 às 16h00); usar roupas protetoras, chapéus de aba larga e óculos de sol ao ar livre; aplicar protetor solar de amplo espectro e resistente à água (FPS ≥30 conforme recomendações da American Academy of Dermatology) durante todo o ano; evitar lâmpadas e câmaras de bronzeamento.`,
    scientific_basis: `O melanoma desenvolve-se por meio de múltiplos genes e vias de sinalização cooperantes. Múltiplos estudos de GWAS implicaram TP53, TYR e MITF na suscetibilidade ao melanoma; por exemplo, portar o alelo C em TP53 rs1641548 pode aumentar o risco de melanoma.`,
  },
  breast_cancer: {
    etiology: `A etiologia do câncer de mama não é totalmente compreendida e envolve numerosos fatores externos, bem como suscetibilidade genética intrínseca, atuando ao longo do tempo para impulsionar mutação, transformação maligna, progressão e metástase das células epiteliais mamárias.

Fatores genéticos

Estudos de GWAS identificaram uma série de polimorfismos genéticos associados à suscetibilidade ao câncer de mama.

Fatores ambientais

Incluem radiação ionizante, poluição ambiental, exposição a estrogênio endógeno e exógeno, inatividade física, má nutrição, tabagismo e consumo pesado de álcool.

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer de mama geralmente surge de múltiplas alterações genéticas sob influências ambientais.`,
    symptoms: `O câncer de mama precoce frequentemente carece de sinais ou sintomas típicos e é muitas vezes detectado por exame físico de rotina ou rastreamento. Sinais clássicos geralmente aparecem em estágios intermediários ou avançados:

1. Nódulo mamário

80% das pacientes com câncer de mama apresentam-se inicialmente com um nódulo mamário — geralmente descoberto incidentalmente e indolor, com apenas uma minoria apresentando dor leve surda ou aguda.

2. Descarga papilar

Secreção sanguinolenta unilateral por ducto único justifica investigação adicional, especialmente quando acompanhada de nódulo mamário.

3. Alterações cutâneas

Mais comumente retração da pele ('casca de laranja' ou sinal da covinha) causada pela invasão tumoral e tração dos ligamentos de Cooper.

4. Anormalidades do mamilo e da aréola

Retração ou elevação do mamilo, ou alterações eczematosas semelhantes à doença de Paget (prurido, erosão, ulceração, crostas, descamação, dor em queimação).

5. Linfadenopatia axilar

O câncer de mama oculto sem massa mamária palpável apresenta-se frequentemente primeiro com linfonodos axilares aumentados.`,
    diagnosis: `1. Palpação clínica das mamas

A maioria dos cânceres de mama apresenta-se como massas palpáveis ao exame físico.

2. Exames de imagem

Mamografia (radiografia das mamas), ultrassonografia mamária e RM das mamas.

3. Exames laboratoriais

Bioquímica sanguínea e dosagem de marcadores tumorais séricos.

4. Diagnóstico histopatológico

O diagnóstico patológico é a base definitiva para confirmar o câncer de mama e orientar o tratamento.`,
    prevention: `Além de evitar radiação ionizante, poluição e infecções enquanto se pratica exercícios regularmente e se fortalece a imunidade, medidas específicas ajudam a reduzir o risco de câncer de mama:

1. Evitar fatores de risco modificáveis

Embora idade e histórico familiar não sejam modificáveis, fatores de estilo de vida (álcool, tabagismo, IMC elevado, sedentarismo), terapia de reposição hormonal na menopausa e sofrimento psicológico crônico podem ser ativamente modificados.

2. Hábitos alimentares saudáveis

Dietas pobres em gorduras, frutas e vegetais ricos em antioxidantes e vitaminas C e D podem conferir proteção; estudos asiáticos sugerem que alimentos à base de soja podem reduzir o risco (embora estudos ocidentais não tenham confirmado isso de forma consistente).

3. Prevenção para mulheres de alto risco (medicação e cirurgia)

Mulheres de alto risco que consideram quimioprevenção antiestrogênica ou mastectomia profilática devem passar por avaliação em centros especializados em mama qualificados, exercendo cautela dados os limitados dados de validação específicos para a população chinesa.`,
    scientific_basis: `A interpretação faz referência a um estudo de 2021 na Nature Genetics em populações japonesa e europeia (179.000 amostras do BioBank Japan em 220 fenótipos, metanalisadas com UK Biobank e FinnGen totalizando 628.000 amostras), identificando 46 SNPs significativamente associados ao câncer de mama; 14 loci com controle de qualidade aprovado foram selecionados para predição de risco genético.`,
  },
  cervical_cancer: {
    etiology: `A suscetibilidade genética pode afetar a suscetibilidade à infecção por HPV, a persistência viral e a velocidade de progressão do câncer de colo do útero. O ambiente e o estilo de vida iniciam a tumorigênese, enquanto a genética individual determina a suscetibilidade.

Fatores genéticos

Um GWAS em população chinesa confirmou o locus 6p21.32 previamente relatado e identificou recentemente dois loci de suscetibilidade em EXOC1 (4q12) e GSDMB (17q12), que codificam proteínas envolvidas na imunidade inata e na proliferação de células tumorais.

Fatores ambientais e de estilo de vida

A infecção persistente por papilomavírus humano (HPV) de alto risco é a causa primária do câncer de colo do útero e das lesões pré-cancerosas; fatores de risco adicionais incluem início precoce da vida sexual, múltiplos parceiros sexuais, multiparidade, tabagismo, uso prolongado de contraceptivos orais e imunodeficiência/imunossupressão.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença desenvolve-se por meio de múltiplas alterações genéticas interagindo com fatores ambientais e de estilo de vida.`,
    symptoms: `Lesões pré-cancerosas cervicais e câncer de colo do útero precoce podem ser completamente assintomáticos. À medida que as lesões progridem, as pacientes podem apresentar sangramento vaginal pós-coito (de contato), leucorreia anormal (com estrias de sangue ou aumento do corrimento), sangramento vaginal irregular ou sangramento pós-menopausa.

Estágios intermediários e avançados podem apresentar hemorragia vaginal intensa, corrimento aquoso/fétido, dor lombar, sintomas compressivos (polaciúria, constipação, edema de membros inferiores, obstrução ureteral, hidronefrose, uremia) e consumpção sistêmica (anemia, febre, caquexia).`,
    diagnosis: `1. Exames de rastreamento e diagnóstico

Citologia cervical

A citologia em meio líquido (TCT) é vital para detectar lesões intraepiteliais escamosas e câncer de colo do útero precoce, oferecendo alta especificidade embora menor sensibilidade.

Teste de HPV de alto risco

Maior sensibilidade que a citologia; amplamente utilizado clinicamente para detectar neoplasia intraepitelial cervical (NIC) e monitorar o acompanhamento pós-tratamento.

Colposcopia

Avalia lesões suspeitas do trato genital inferior quando clinicamente indicado (não recomendada como rastreamento primário).

2. Padrão diagnóstico

A biópsia histopatológica sob visão colposcópica ou direta é o padrão-ouro para o diagnóstico definitivo.`,
    prevention: `1. Vacinação contra HPV

Conforme o Chinese Expert Consensus on Clinical Application of HPV Vaccines, recomenda-se que mulheres elegíveis portadoras de variantes de suscetibilidade (rs13117307, rs4282438, rs8067378, rs9277952) recebam a vacinação contra HPV — idealmente antes da primeira atividade sexual, ou o mais cedo possível mesmo após exposição sexual.

2. Rastreamento regular de HPV

As diretrizes da OMS de 2021 recomendam o teste de HPV como o método de rastreamento primário preferencial. As diretrizes abrangentes de controle do câncer de colo do útero da China recomendam iniciar o rastreamento aos 25–30 anos; mulheres com idade ≥65 anos podem interromper o rastreamento se tiverem 3 exames citológicos negativos consecutivos a cada 3 anos ou 2 testes de HPV negativos consecutivos a cada 5 anos nos 10 anos anteriores, sem histórico de NIC.

3. Evitar comportamentos de alto risco

Evitar início sexual precoce (<20 anos), múltiplos parceiros sexuais (>1), multiparidade, tabagismo, contraceptivos orais de uso prolongado, má nutrição e negligência ao rastreamento de rotina.`,
    scientific_basis: `A interpretação faz referência a um GWAS de 2013 em população chinesa na Nature Genetics (descoberta: 1.364 casos de câncer de colo do útero e 3.028 controles; validação: 4.167 casos e 7.196 controles), identificando 4 loci de suscetibilidade (2 loci fortes previamente replicados e 2 novos loci) ligados à resposta imune, suscetibilidade/persistência do HPV, progressão da doença e proliferação tumoral.`,
  },
  ovarian_cancer: {
    etiology: `A etiologia do câncer de ovário permanece incerta e reflete fatores genéticos e ambientais combinados.

Fatores genéticos

O risco está estreitamente ligado ao histórico familiar (número de parentes afetados, idade ao diagnóstico e grau de parentesco), bem como a síndromes hereditárias como síndrome de Lynch e síndrome de Li-Fraumeni.

Fatores ambientais

Desequilíbrio endócrino, endometriose, tabagismo, dieta rica em gorduras, obesidade e estresse psicológico podem aumentar o risco de câncer de ovário.

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer de ovário geralmente surge de múltiplas alterações genéticas combinadas com exposições ambientais.`,
    symptoms: `As manifestações clínicas variam conforme o subtipo histológico:

1. Câncer epitelial de ovário

Subtipo mais comum, observado principalmente em mulheres de meia-idade e idosas; os sintomas precoces são sutis, progredindo para desconforto no abdome inferior, distensão abdominal, anorexia, fadiga, perda de peso e aumento da frequência urinária/intestinal quando se desenvolvem ascite ou metástases.

2. Tumores malignos de células germinativas do ovário

Comuns em mulheres jovens e meninas (raros após a menopausa), apresentando-se tipicamente com massa abdominal, distensão, febre e dor abdominal aguda intensa caso ocorra ruptura tumoral.

3. Tumores malignos do estroma e do cordão sexual

Representam cerca de 5% das neoplasias malignas ovarianas e frequentemente exibem atividade endócrina, apresentando-se com massa abdominal e distúrbios hormonais.

4. Tumores metastáticos para o ovário

Tumores primários de mama, trato reprodutivo ou sistema urinário frequentemente se apresentam acompanhados dos sintomas do sítio primário.`,
    diagnosis: `O diagnóstico integra história clínica, exame físico, exames laboratoriais e de imagem.

1. Exames laboratoriais

(1) Marcadores tumorais

CA125 sérico e proteína do epidídimo humano 4 (HE4) têm o maior valor clínico no câncer epitelial de ovário para diagnóstico, monitoramento e vigilância de recidiva; outros marcadores incluem AFP, β-hCG, NSE, LDH, CA19-9 e CA153.

(2) Citologia

O exame do líquido ascítico, lavado peritoneal ou derrame pleural pode identificar células malignas.

(3) Histopatologia

O exame patológico de tecido de biópsia cirúrgica é o padrão-ouro para confirmar o câncer de ovário.

2. Exames de imagem e endoscópicos

(1) Ultrassonografia

Ferramenta de rastreamento de primeira linha preferencial; a ultrassonografia transvaginal (USTV) oferece alta resolução livre da interferência de obesidade/gases intestinais (ultrassonografia transretal para mulheres sem histórico sexual).

(2) TC abdominopélvica

Modalidade mais amplamente utilizada; detecta diminutas áreas de gordura intralesional e calcificações, auxiliando na detecção de tumores de células germinativas.

(3) RM pélvica

Alto contraste de partes moles avaliando gordura e hemorragia, alcançando 83%–91% de acurácia na distinção entre massas ovarianas benignas e malignas.

(4) PET-TC

Avalia atividade metabólica e metástases ocultas para estadiamento preciso, embora não recomendada para rastreamento de rotina devido ao custo.

(5) Endoscopia gastrointestinal

Exclui tumores gastrointestinais primários com metástase para os ovários, especialmente em pacientes mais jovens com CA19-9 ou CEA acentuadamente elevados.

(6) Laparoscopia

Biópsia cirúrgica minimamente invasiva para excluir massas pélvicas inflamatórias ou peritonite tuberculosa.`,
    prevention: `Como não existe uma única medida preventiva direcionada, o cuidado diário com a saúde ajuda a reduzir o risco:

1. Exames ginecológicos regulares

Check-ups ginecológicos periódicos ajudam a detectar e manejar precocemente distúrbios ginecológicos.

2. Manter o bem-estar emocional

A desregulação endócrina induzida pelo estresse pode promover a doença; manter uma atitude positiva e aliviar o estresse por meio de música, corrida leve, ioga ou leitura.

3. Manejo ativo de neoplasias malignas primárias

Mulheres de alto risco (por exemplo, pacientes com câncer de mama ou gastrointestinal) requerem acompanhamento ginecológico regular para detectar precocemente metástase ovariana ou tumores ovarianos primários.

4. Dieta equilibrada

Evitar dietas prolongadas ricas em gorduras que elevam o estrogênio endógeno e desregulam o equilíbrio endócrino.`,
    scientific_basis: `Pesquisadores de Harvard, Mucci LA et al., publicaram um estudo de 2016 no JAMA analisando mais de 200.000 gêmeos nórdicos (Dinamarca, Finlândia, Noruega e Suécia), constatando que fatores genéticos respondem por 39% da suscetibilidade ao câncer de ovário. Além disso, um GWAS de 2014 em população chinesa na Nature Communications associou COL15A1 e outros loci ao risco de câncer de ovário.`,
  },
  uterine_fibroids: {
    etiology: `A etiologia exata permanece incerta, embora as evidências impliquem suscetibilidade genética e fatores ambientais/hormonais.

Fatores genéticos

40%–50% dos miomas uterinos apresentam alterações cromossômicas estruturais; filhas de mães afetadas têm risco 2,5 vezes maior, e gêmeos monozigóticos apresentam o dobro da concordância de gêmeos dizigóticos. Estudos de GWAS associam variantes em TP53, TERT e WNT4 a maior risco de miomas.

Fatores ambientais

Os miomas ocorrem predominantemente durante os anos reprodutivos (raros antes da puberdade, regredindo após a menopausa). Menarca precoce, nuliparidade ou gestação tardia, síndrome dos ovários policísticos (SOP), tabagismo, terapia de reposição hormonal, hipertensão, consumo de álcool, obesidade e estresse psicológico estão estreitamente associados a maior risco.

O histórico genético confere suscetibilidade, não inevitabilidade; os miomas geralmente se desenvolvem por meio de múltiplos fatores genéticos interagindo com influências ambientais e hormonais.`,
    symptoms: `Frequentemente assintomáticos e descobertos incidentalmente em exame físico. Classificados conforme a relação com o miométrio em miomas intramurais, subserosos e submucosos (que podem coexistir); os sintomas correlacionam-se com localização, tamanho e degeneração, e não com o número:

1. Anormalidades menstruais

O aumento da cavidade uterina e a congestão venosa endometrial causam menorragia, menstruações prolongadas, sangramento irregular ou corrimento seropurulento, podendo levar à anemia secundária (fadiga, palpitações).

2. Massa abdominal inferior

Sensação de peso no baixo ventre e lombalgia; palpável abdominalmente quando o tamanho uterino excede 12 semanas de gestação.

3. Aumento do corrimento vaginal

Miomas intramurais aumentam a secreção glandular endometrial; infecção ou necrose causa corrimento purulento abundante ou sanguinolento com odor fétido.

4. Sintomas compressivos

A compressão da bexiga ou do ureter causa urgência, polaciúria, disúria ou retenção; a compressão retal causa constipação ou disquezia.

5. Impacto na gestação

Miomas submucosos e miomas intramurais que distorcem o colo uterino podem causar infertilidade ou abortamento.`,
    diagnosis: `O diagnóstico baseia-se em história médica, exame físico e exames de imagem — principalmente ultrassonografia e RM.

A ultrassonografia transvaginal é mais comumente utilizada (ultrassonografia transabdominal para grandes massas extrapélvicas, obesidade ou mulheres sem vida sexual ativa; ultrassonografia transretal quando a via transvaginal é inadequada; ultrassonografia laparoscópica intraoperatória antes da cirurgia), embora a ultrassonografia tenha precisão limitada para múltiplos miomas diminutos (<0,5 cm).

A RM detecta miomas tão pequenos quanto 0,3 cm e define com precisão tamanho, número e localização, servindo como importante exame complementar para múltiplos miomas pequenos.`,
    prevention: `1. Ultrassonografia ginecológica regular

Exames pélvicos de rotina permitem detecção precoce e monitoramento.

2. Manter o bem-estar emocional

Gerenciar estresse e ansiedade por meio de música, corrida leve, ioga ou leitura para apoiar o equilíbrio endócrino.

3. Evitar ingestão crônica rica em gorduras

Limitar dietas ricas em gorduras que elevam a estimulação estrogênica endógena e utilizar medicamentos ou suplementos de hormônios sexuais com critério.

4. Fortalecer a imunidade

Ter uma dieta equilibrada com oligoelementos adequados, praticar exercícios regularmente, manter peso normal e manter horários regulares de sono.

5. Saúde reprodutiva feminina

Manter boa higiene menstrual, buscar atendimento oportuno para anormalidades menstruais e praticar contracepção eficaz para evitar abortos provocados repetidos que lesam o endométrio e o colo uterino.`,
    scientific_basis: `A interpretação faz referência a um estudo de 2021 na Nature Genetics em populações japonesa e europeia (179.000 amostras do BioBank Japan em 220 fenótipos, metanalisadas com UK Biobank e FinnGen totalizando 628.000 amostras), identificando 53 SNPs significativamente associados a miomas uterinos próximos a genes incluindo CHEK2, ITGA11 e DOCK5; 10 loci com controle de qualidade aprovado foram selecionados para predição de risco genético.`,
  },
  male_breast_cancer: {
    etiology: `O câncer de mama masculino tem etiologia complexa envolvendo fatores genéticos e ambientais.

Fatores genéticos

Homens com um parente de primeiro grau afetado enfrentam risco aumentado. Variantes genéticas em genes como CASC21 e RAD51B também contribuem para a suscetibilidade ao câncer de mama masculino.

Fatores ambientais

Exposição à radiação, trauma mamário localizado e terapia clínica com estrogênio podem promover o câncer de mama masculino.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença geralmente surge de múltiplas alterações genéticas interagindo com fatores ambientais.`,
    symptoms: `Mais comumente apresenta-se como um nódulo mamário indolor — tipicamente firme e subareolar ou periareolar inicialmente — potencialmente acompanhado de retração do mamilo, crostas, descarga sanguinolenta, edema da pele da mama/tórax, ulceração e linfadenopatia axilar.

A disseminação metastática causa mal-estar sistêmico e sintomas específicos de cada sítio.`,
    diagnosis: `Como os sintomas precoces são sutis (em sua maioria nódulos indolores), os pacientes frequentemente se apresentam tardiamente; o diagnóstico integra apresentação clínica, exame físico e exames de imagem.

1. Exame físico

Rastreamento inicial para nódulos mamários, alterações cutâneas, descarga papilar e linfadenopatia axilar ou supraclavicular ipsilateral.

2. Exames de imagem

Ultrassonografia mamária

Modalidade de imagem de primeira linha preferencial para caracterização preliminar de massas mamárias.

RM das mamas

Utilizada para estadiamento, destacando-se na detecção de lesões diminutas, multicêntricas ou multifocais e na definição da extensão da doença.`,
    prevention: `Como as causas exatas permanecem incertas, medidas preventivas específicas são limitadas:

1. Monitorar alterações mamárias súbitas

Consultar prontamente um especialista diante de dor mamária localizada recente, sensibilidade, nódulos indolores mal delimitados, retração do mamilo ou descarga papilar.

2. Usar suplementos com critério

Evitar ingestão excessiva de tônicos ou suplementos que possam conter hormônios exógenos e desregular o equilíbrio estrogênico.

3. Estilo de vida saudável

Abandonar o tabagismo e o álcool, praticar exercícios regularmente, fortalecer a imunidade e manter uma dieta equilibrada.`,
    scientific_basis: `Valentina Silvestri et al. (Sapienza University of Rome) publicaram um estudo multicêntrico de caso–controle no European Journal of Cancer (386 casos de câncer de mama masculino incluindo 50 portadores de BRCA1/2 vs. 1.105 controles masculinos saudáveis incluindo 197 portadores não afetados de BRCA1/2), identificando 5 SNPs significativamente associados ao câncer de mama masculino — destacando RAD51B (envolvido no reparo de DNA por recombinação homóloga) como potencial modificador de risco para homens portadores de BRCA1/2.`,
  },
  prostate_cancer: {
    etiology: `A etiologia e a patogênese do câncer de próstata são complexas e estão estreitamente ligadas a fatores genéticos e exógenos (ambiente e dieta).

Fatores genéticos

A genética é um dos fatores de risco mais fortes: homens com um parente de primeiro grau afetado têm mais do que o dobro do risco. Estudos de GWAS do Leste Asiático identificaram SNPs específicos de população, indicando diferenças étnicas na suscetibilidade genética em comparação com populações europeias.

Fatores exógenos

O consumo excessivo de álcool é um fator de alto risco correlacionado à mortalidade específica por câncer de próstata; tanto níveis excessivamente baixos quanto altos de vitamina D foram associados à incidência de câncer de próstata, particularmente doença de alto grau.

O histórico genético confere suscetibilidade, não inevitabilidade; a doença geralmente surge de múltiplas alterações genéticas interagindo com fatores ambientais e de estilo de vida.`,
    symptoms: `O câncer de próstata precoce tem crescimento lento e geralmente é assintomático. Uma vez que o crescimento tumoral causa aumento prostático ou disseminação extraprostática, os sintomas podem incluir:

Dificuldade para urinar, polaciúria, jato urinário fraco ou interrompido.

Perda urinária ao rir ou tossir.

Incapacidade de urinar em pé.

Dor ou queimação ao urinar ou ejacular.

Redução do volume ejaculado, hematúria ou hematospermia.

Pressão ou dor retal.

Disfunção erétil.`,
    diagnosis: `O fluxo diagnóstico padrão combina exame físico, exames laboratoriais e exames de imagem para rastrear pacientes suspeitos, seguido de biópsia prostática para confirmação histológica.

Exame físico

O toque retal (TR) detecta nódulos prostáticos firmes, embora tumores precoces frequentemente apresentem achados normais ao TR.

Exames laboratoriais

O antígeno prostático específico (PSA) é o biomarcador sérico mais importante (faixa de referência normal: 0–4 ng/mL).

Exames de imagem

Incluem ultrassonografia transretal (USTR), RM, PET-TC e urografia excretora.

Biópsia anatomopatológica

A biópsia prostática por agulha — tipicamente guiada por USTR — é o método principal para diagnóstico patológico definitivo.`,
    prevention: `1. Rastreamento

O rastreamento sérico com PSA é recomendado para homens de alto risco com expectativa de vida >10 anos que atendam aos critérios de rastreamento.

2. Modificação do estilo de vida

Evitar tabagismo e álcool, limitar dietas ricas em gorduras, prevenir infecções sexualmente transmissíveis, evitar exposição excessiva a cádmio e borracha, consumir alimentos à base de soja ricos em proteína vegetal e chá verde, garantir vitamina E e selênio adequados na dieta e praticar exercícios regularmente.`,
    scientific_basis: `A interpretação faz referência a um estudo de 2021 na Nature Genetics em populações japonesa e europeia (179.000 amostras do BioBank Japan em 220 fenótipos, metanalisadas com UK Biobank e FinnGen totalizando 628.000 amostras), identificando 59 SNPs significativamente associados à suscetibilidade ao câncer de próstata.`,
  },
  testicular_cancer: {
    etiology: `O câncer testicular apresenta acentuadas disparidades raciais/étnicas, com incidência substancialmente menor em populações negras e não brancas do que em populações brancas devido a combinações pouco compreendidas de fatores genéticos, estilo de vida, ambientais e hormonais.

Fatores genéticos

O histórico familiar é um forte fator de risco: irmãos, filhos ou pais afetados aumentam o risco em 6,3 vezes, 4,7 vezes e 4,4 vezes, respectivamente.

Fatores ambientais

A incidência mostra variação geográfica distinta, com maiores taxas padronizadas por idade na Europa Ocidental (7,8%), Europa Setentrional (6,7%) e Austrália (6,5%), e menores taxas na Ásia e África (<1,0%).

O histórico genético confere suscetibilidade, não inevitabilidade; o câncer testicular geralmente se desenvolve por meio de múltiplas alterações genéticas combinadas com fatores ambientais.`,
    symptoms: `Os pacientes tipicamente apresentam uma massa testicular solitária indolor no lado afetado.

1. Sintomas precoces

Mais comumente um nódulo testicular solitário indolor.

2. Sintomas típicos

Inicialmente sutis; o crescimento tumoral gradual causa massa testicular unilateral, sensação de peso e leve repuxamento ou dor surda, enquanto o epidídimo e o ducto deferente permanecem normais. Massas abdominais ou inguinais em crescimento em pacientes com criptorquidia sugerem transformação maligna.

3. Sintomas acompanhantes

Uma minoria dos tumores secreta β-hCG, causando ginecomastia; cerca de 10% apresentam sintomas relacionados a metástases, como dor lombar, tosse, hemoptise, dispneia, náuseas/vômitos, edema de membros inferiores ou dor óssea.`,
    diagnosis: `1. Exame físico

A palpação escrotal bimanual revela aumento testicular unilateral ou uma massa firme e endurecida.

2. Exames laboratoriais

Marcadores tumorais testiculares séricos: alfafetoproteína (AFP), gonadotrofina coriônica humana beta (β-hCG) e lactato desidrogenase (LDH).

3. Exames de imagem

Ultrassonografia

Exame inicial preferencial para avaliar o parênquima testicular e rastrear massas retroperitoneais.

TC ou RM

Auxilia no diagnóstico, diagnóstico diferencial e avaliação de metástase em linfonodos retroperitoneais.`,
    prevention: `1. Rastrear criptorquidia

A criptorquidia (testículo não descido) correlaciona-se fortemente com o câncer testicular, apresentando risco 3–14 vezes maior do que a população geral; mesmo a orquidopexia precoce não elimina completamente o risco maligno.

2. Autoexame

Como os testículos são superficiais, o autoexame mensal é viável: apoiar a bolsa escrotal na palma da mão e rolar suavemente cada testículo entre os dedos. Inchaço unilateral, assimetria, pequenos nódulos duros ou enduração firme justificam avaliação médica imediata.

3. Prevenir traumas

Proteger os testículos contra lesões, usar roupas íntimas folgadas e evitar compressão crônica.`,
    scientific_basis: `A criptorquidia é o principal fator de risco juntamente com genética, idade, etnia e hormônios. Estudos de herdabilidade estimam que fatores genéticos respondem por cerca de 37% da suscetibilidade ao câncer testicular, consistente com o risco elevado em pais e irmãos de pacientes afetados. Estudos de GWAS implicaram genes incluindo DMRT1, BAK1 e PKNOX2 no risco de câncer testicular.`,
  },
};

export const LIMITATIONS: MonographLimitations = [
  "1. O Estudo de Associação Ampla do Genoma (GWAS) é o principal método científico e analítico utilizado neste serviço de testagem. O GWAS reflete correlação estatística, e não causalidade absoluta, entre os traços/características testados e os genes testados.",
  "2. A saúde humana é influenciada conjuntamente pela genética, pelo estilo de vida e por fatores ambientais. Os resultados do teste explicam apenas uma parcela dos fatores genéticos; fatores não genéticos, como ambiente adquirido, alterações fisiológicas ou patológicas (por exemplo, peso, sexo, hábitos alimentares, doenças), também podem causar discrepâncias entre os resultados do teste e a apresentação real. A interpretação final baseia-se na literatura científica citada ou no consenso da área.",
  "3. Como este teste analisa apenas o nível genético, sem considerar influências do estilo de vida e do ambiente, os valores de risco refletem apenas uma avaliação genética. Um resultado de 'Alto Risco' não significa que você definitivamente desenvolverá a doença; da mesma forma, um resultado de 'Baixo Risco' não significa que você definitivamente não desenvolverá a doença.",
  "4. Os resultados do teste servem apenas como uma explicação parcial em nível genético e não equivalem a um diagnóstico médico ou clínico. Eles não devem ser utilizados de forma independente para prevenção, diagnóstico, monitoramento, vigilância terapêutica, avaliação de saúde ou predição de doenças hereditárias, destinando-se apenas a referência de pesquisa. Este relatório não deve ser utilizado diretamente para tomar decisões médicas, clínicas ou terapêuticas. Consulte um médico para necessidades médicas ou de tratamento; caso a decisão de um médico divirja deste relatório, prevalecerá a decisão do médico.",
  "5. Os resultados do teste podem não cobrir todas as variantes genéticas associadas aos itens testados.",
  "6. Dadas as limitações das tecnologias atuais de testagem genética e as diferenças biológicas individuais, resultados falso-positivos ou falso-negativos ainda podem ocorrer mesmo quando todos os procedimentos operacionais tenham sido rigorosamente seguidos.",
  "7. Os resultados do teste e o conteúdo do relatório podem ser continuamente iterados e otimizados à medida que a pesquisa científica avança; o relatório atual representa uma referência em estágio compatível com as capacidades científicas e de testagem existentes.",
];
