import type { KnowledgeBase } from '../types/knowledge';
import type { LocaleCode } from './locales';

type ReadingGuideData = KnowledgeBase['readingGuide'];
type NonZhEnLocale = Exclude<LocaleCode, 'zh' | 'en'>;

const READING_GUIDE_BY_LOCALE: Record<NonZhEnLocale, ReadingGuideData> = {
  'zh-TW': {
    detectionNotes: [
      '1、人體特徵受基因、生活方式和環境等因素共同影響，基因檢測結果只能解釋基因層面的部分因素，本報告的最終解釋以參考的科研文獻為依據。',
      '2、由於本檢測僅對基因層面進行分析，未考慮外部因素的影響。因此，當風險評級為「高風險」時不代表一定會得病；同理，「低風險」不代表一定不會得病。',
      '3、檢測結果僅提示個體特徵或性狀與受檢基因的相關性，不能等同於醫學診斷。如需確診是否患病，建議到醫院相關科室就診。',
      '4、檢測結果可能會隨著科學研究進步而不斷迭代和優化，目前報告內容只能作為在現有科學和檢驗水平下的階段性供參考的檢測資料。',
    ],
    limitations: [
      '1、「全基因體關聯分析」是本次檢測服務採用的主要科研和分析方法，「全基因體關聯分析」反映的是受檢人性狀或特徵與檢測基因之間的相關性而非絕對因果性；',
      '2、人體特徵受基因、生活方式和環境等因素共同影響，檢測結果只能解釋基因層面的部分因素，後天環境、生理或病理改變等非遺傳因素（如體重、性別、飲食習慣、疾病等）也會造成檢測結果與實際表現不一致的情況，本報告的最終解釋以參考的科研文獻或者行業共識為依據；',
      '3、由於本檢測僅對基因層面進行分析，未考慮生活方式和環境因素的影響。因此，檢測結果的風險值僅僅是對基因層面進行評估，當風險評級為「高風險」時，不代表一定會患病；同理，「低風險」不代表一定不會患病；',
      '4、檢測結果僅作為基因層面的部分因素解釋，不等同於醫學或者臨床診斷，不可單獨作為疾病預防、診斷、監護、治療監測、健康評價或者遺傳性疾病預測之用途，僅供科研目的使用。若有醫學、臨床或者治療相關的需求，請諮詢臨床醫生，並以臨床醫生的決策為準；',
      '5、檢測結果可能未涵蓋與檢測項目有關的全部遺傳變異；',
      '6、鑑於當前基因檢測技術水平的限制和受檢者個體差異等不同原因，即使在檢測人員已經履行了全部工作職責和操作程序的情況下，仍有可能出現假陽性或假陰性的現象；',
      '7、檢測結果和報告內容可能會隨著科學研究進步而不斷迭代和優化，目前報告內容只能作為現有科學和檢驗水平下的階段性參考；',
      '8、本檢測服務面向廣泛的健康人群，主要幫助受檢者從基因層面更好地瞭解自我。本服務的檢測結果或者報告，並非針對特定疾病或患有/潛在患有特定疾病的人群而出具。',
    ],
    riskLegend: {
      increased: '↑ 代表該位點會增加患病風險',
      normal: '— 代表該位點風險正常',
      decreased: '↓ 代表該位點會降低患病風險',
    },
  },
  ja: {
    detectionNotes: [
      '1. ヒトの形質は遺伝、生活習慣、環境要因の複合的な影響を受けます。遺伝子検査の結果は遺伝的要因の一部を説明するものであり、本レポートの最終解釈は引用された科学文献に基づきます。',
      '2. 本検査は外部要因を考慮せず遺伝子レベルのみを解析するため、「リスク上昇」の判定は必ず発症することを意味せず、「リスク低下」の判定も発症しないことを保証するものではありません。',
      '3. 検査結果は個人の形質・特徴と対象遺伝子との関連性を示すものであり、医学的診断と同等ではありません。臨床診断が必要な場合は医療機関の専門科へご相談ください。',
      '4. 科学研究の進展に伴い、検査結果は継続的に更新・精緻化される場合があります。本レポートの内容は現行の科学・検査基準に基づく段階的な参考データです。',
    ],
    limitations: [
      '1. 本検査サービスでは主にゲノムワイド関連解析（GWAS）を科学的分析手法として用いています。GWASは対象形質と遺伝子の統計的相関を示すものであり、絶対的な因果関係を示すものではありません。',
      '2. ヒトの形質は遺伝、生活習慣、環境要因の共同作用を受けます。検査結果は遺伝的要因の一部のみを説明するため、後天的な環境や生理的・病理的変化（体重、性別、食習慣、既往症など）により検査結果と実際の臨床像に差異が生じる場合があります。最終解釈は引用文献または業界コンセンサスに基づきます。',
      '3. 本検査は生活習慣や環境要因を考慮せず遺伝子レベルのみを解析するため、リスク値は遺伝的評価のみを反映します。「リスク上昇」は必ず発症することを意味せず、「リスク低下」も必ず発症しないことを意味しません。',
      '4. 検査結果は遺伝子レベルにおける部分的な説明に過ぎず、医学的・臨床的診断には該当しません。疾病の予防、診断、経過観察、治療モニタリング、健康評価、遺伝性疾患の予測に単独で使用してはならず、研究参考用としてのみ提供されます。医療・臨床上の判断が必要な場合は医師に相談し、医師の判断を優先してください。',
      '5. 本検査結果は対象項目に関連するすべての遺伝子変異を網羅していない可能性があります。',
      '6. 現行の遺伝子検査技術の限界および個人の生物学的差異により、担当者が標準作業手順を完全に遵守した場合でも偽陽性または偽陰性が生じる可能性があります。',
      '7. 科学研究の進歩に伴い、検査結果およびレポート内容は継続的に更新・最適化されます。本レポートは現行の科学・検査能力のもとでの段階的な参考資料です。',
      '8. 本検査サービスは一般の健常者が遺伝子レベルで自己理解を深めることを目的としており、特定疾患の診断済みまたは疑いのある個人を対象としたものではありません。',
    ],
    riskLegend: {
      increased: '↑ この遺伝子座が疾患リスクを上昇させることを示します',
      normal: '— この遺伝子座が一般的な標準リスクであることを示します',
      decreased: '↓ この遺伝子座が疾患リスクを低下させることを示します',
    },
  },
  ko: {
    detectionNotes: [
      '1. 인간의 형질은 유전, 생활습관, 환경 요인의 복합적인 영향을 받습니다. 유전자 검사 결과는 유전적 요인의 일부만을 설명하며, 본 보고서의 최종 해석은 인용된 과학 문헌에 근거합니다.',
      '2. 본 검사는 외부 요인을 반영하지 않고 유전자 수준만 분석하므로, ‘위험 증가’ 판정이 반드시 발병을 의미하지 않으며 ‘위험 감소’ 판정 역시 미발병을 보장하지 않습니다.',
      '3. 검사 결과는 개인의 형질과 대상 유전자 간의 연관성을 나타낼 뿐 의학적 진단과 동일하지 않습니다. 임상 진단이 필요한 경우 관련 병원 진료과에 상담하시기 바랍니다.',
      '4. 과학 연구의 발전에 따라 검사 결과는 지속적으로 보완·갱신될 수 있습니다. 현재 보고서 내용은 현행 과학 및 검사 기준에 따른 단계적 참고 자료입니다.',
    ],
    limitations: [
      '1. 본 검사 서비스는 주로 전장유전체 연관분석(GWAS)을 과학적 분석 방법으로 사용합니다. GWAS는 대상 형질과 유전자 간의 통계적 상관관계를 반영하며 절대적인 인과관계를 의미하지 않습니다.',
      '2. 인간의 형질은 유전, 생활습관, 환경 요인의 상호작용으로 결정됩니다. 검사 결과는 유전적 요인의 일부만 설명하므로 후천적 환경, 생리적·병리적 변화(체중, 성별, 식습관, 기저질환 등)에 따라 실제 임상 양상과 차이가 날 수 있습니다. 최종 해석은 인용된 과학 문헌 또는 학계 합의에 따릅니다.',
      '3. 본 검사는 생활습관과 환경적 영향을 제외하고 유전자 수준만 분석하므로 위험 수치는 유전적 평가만을 반영합니다. ‘위험 증가’가 반드시 발병을 뜻하지 않으며, ‘위험 감소’가 반드시 발병하지 않음을 뜻하지도 않습니다.',
      '4. 검사 결과는 유전자 수준의 부분적 설명일 뿐 의학적·임상적 진단이 아닙니다. 질병 예방, 진단, 추적 관찰, 치료 모니터링, 건강 평가 또는 유전질환 예측에 단독으로 사용될 수 없으며 연구 참고용으로만 제공됩니다. 진료나 치료 결정이 필요한 경우 반드시 전문의와 상의하시기 바랍니다.',
      '5. 본 검사 결과는 해당 항목과 관련된 모든 유전 변이를 포함하지 않을 수 있습니다.',
      '6. 현행 유전자 검사 기술의 한계와 개인의 생물학적 차이로 인해 표준 작업 절차를 모두 준수하더라도 위양성 또는 위음성 결과가 발생할 수 있습니다.',
      '7. 과학 연구가 발전함에 따라 검사 결과와 보고서 내용은 지속적으로 개선될 수 있으며, 본 보고서는 현행 과학 및 검사 수준에서의 단계적 참고 자료입니다.',
      '8. 본 검사 서비스는 일반 건강인이 유전자 수준에서 자신을 이해하도록 돕기 위한 것으로, 특정 질환을 진단받았거나 의심되는 환자를 대상으로 발급되지 않습니다.',
    ],
    riskLegend: {
      increased: '↑ 해당 유전자좌가 질환 위험을 높임을 나타냅니다',
      normal: '— 해당 유전자좌가 일반 표준 위험임을 나타냅니다',
      decreased: '↓ 해당 유전자좌가 질환 위험을 낮춤을 나타냅니다',
    },
  },
  es: {
    detectionNotes: [
      '1. Los rasgos humanos están influidos conjuntamente por la genética, el estilo de vida y el entorno. Los resultados genéticos solo explican parte de los factores hereditarios; la interpretación final se basa en la literatura científica citada.',
      '2. Dado que esta prueba analiza únicamente el nivel genético sin considerar factores externos, una valoración de «Riesgo elevado» no implica que vaya a desarrollar la enfermedad, ni «Riesgo reducido» garantiza que no la desarrolle.',
      '3. Los resultados indican únicamente asociación estadística entre rasgos y genes evaluados y no equivalen a un diagnóstico médico. Si requiere diagnóstico clínico, consulte con un especialista.',
      '4. Los resultados pueden actualizarse conforme avance la investigación científica. El contenido actual constituye datos de referencia por etapas bajo los estándares vigentes.',
    ],
    limitations: [
      '1. El estudio de asociación del genoma completo (GWAS) es el método analítico principal utilizado. GWAS refleja correlación estadística y no causalidad absoluta entre rasgos y genes.',
      '2. Los rasgos humanos dependen de la genética, el estilo de vida y el entorno; factores no genéticos (peso, sexo, dieta, enfermedades previas) pueden generar diferencias respecto a la presentación clínica real.',
      '3. Al analizar solo el nivel genético sin factores ambientales ni hábitos, los valores reflejan únicamente evaluación genética. Un «Riesgo elevado» no asegura enfermedad y un «Riesgo reducido» no la descarta.',
      '4. Los resultados son solo una explicación parcial con fines de investigación y no equivalen a un diagnóstico médico. No deben usarse para decisiones clínicas sin consultar a un médico; ante discrepancias, prevalecerá el criterio clínico.',
      '5. Es posible que la prueba no cubra todas las variantes genéticas asociadas a los ítems evaluados.',
      '6. Dadas las limitaciones tecnológicas actuales y las diferencias biológicas individuales, pueden producirse falsos positivos o falsos negativos incluso cumpliendo todos los protocolos.',
      '7. El contenido del informe puede optimizarse continuamente con nuevos avances científicos y representa una referencia bajo las capacidades actuales.',
      '8. Este servicio está orientado a población general sana para comprender su perfil genético, y no está diseñado para el diagnóstico de enfermedades específicas.',
    ],
    riskLegend: {
      increased: '↑ Indica que este locus aumenta el riesgo de enfermedad',
      normal: '— Indica un riesgo normal en este locus',
      decreased: '↓ Indica que este locus reduce el riesgo de enfermedad',
    },
  },
  fr: {
    detectionNotes: [
      '1. Les traits humains sont influencés conjointement par la génétique, le mode de vie et l’environnement. Les tests génétiques n’expliquent qu’une part des facteurs héréditaires ; l’interprétation finale repose sur la littérature scientifique citée.',
      '2. Cette analyse portant uniquement sur le niveau génétique sans tenir compte des facteurs externes, un « Risque élevé » ne signifie pas que la maladie surviendra, ni un « Risque réduit » qu’elle ne surviendra pas.',
      '3. Les résultats indiquent uniquement une association statistique et ne constituent pas un diagnostic médical. Pour un diagnostic clinique, veuillez consulter un médecin spécialiste.',
      '4. Les résultats peuvent être mis à jour au fil des avancées scientifiques. Le présent rapport constitue une référence d’étape selon les normes actuelles.',
    ],
    limitations: [
      '1. L’étude d’association pangénomique (GWAS) est la méthode principale utilisée ; elle reflète une corrélation statistique et non une causalité absolue.',
      '2. Les facteurs non génétiques (environnement, poids, sexe, alimentation, pathologies existantes) peuvent entraîner des écarts entre le profil génétique et la présentation clinique réelle.',
      '3. L’évaluation ne prenant pas en compte le mode de vie ou l’environnement, un « Risque élevé » n’implique pas une certitude de maladie et un « Risque réduit » ne garantit pas son absence.',
      '4. Ces résultats sont fournis à titre de référence scientifique et ne doivent pas servir seuls au diagnostic, à la prévention ou aux décisions thérapeutiques. L’avis d’un clinicien prévaut toujours.',
      '5. Le test peut ne pas couvrir l’ensemble des variants génétiques associés aux pathologies étudiées.',
      '6. En raison des limites techniques actuelles et des variations biologiques individuelles, des faux positifs ou faux négatifs restent possibles malgré le respect strict des protocoles.',
      '7. Le contenu du rapport évolue avec la recherche scientifique et représente un état des connaissances à la date d’édition.',
      '8. Ce service s’adresse à la population générale en bonne santé à des fins d’information génétique et non au diagnostic de pathologies avérées ou suspectées.',
    ],
    riskLegend: {
      increased: '↑ Indique que ce locus augmente le risque de maladie',
      normal: '— Indique un risque normal pour ce locus',
      decreased: '↓ Indique que ce locus réduit le risque de maladie',
    },
  },
  de: {
    detectionNotes: [
      '1. Menschliche Merkmale werden gemeinsam durch Genetik, Lebensstil und Umwelt beeinflusst. Gentests erklären nur einen Teil der genetischen Faktoren; die endgültige Interpretation basiert auf der zitierten wissenschaftlichen Literatur.',
      '2. Da dieser Test ausschließlich die genetische Ebene ohne äußere Faktoren analysiert, bedeutet „Erhöht“ keine sichere Erkrankung und „Reduziert“ keine Garantie gegen eine Erkrankung.',
      '3. Testergebnisse zeigen lediglich statistische Assoziationen und ersetzen keine ärztliche Diagnose. Für eine klinische Abklärung wenden Sie sich bitte an eine Fachärztin oder einen Facharzt.',
      '4. Mit dem Fortschritt der Forschung können Ergebnisse laufend aktualisiert werden. Dieser Bericht dient als stufenweise Referenz nach aktuellem Stand.',
    ],
    limitations: [
      '1. Genomweite Assoziationsstudien (GWAS) bilden die wissenschaftliche Grundlage; sie zeigen statistische Korrelationen und keine absolute Kausalität.',
      '2. Nicht-genetische Faktoren wie Umwelt, Gewicht, Geschlecht, Ernährung oder Vorerkrankungen können zu Abweichungen zwischen Testergebnis und klinischem Bild führen.',
      '3. Da Lebensstil und Umwelt unberücksichtigt bleiben, spiegeln Risikowerte nur die genetische Einschätzung wider und erlauben keine sichere Krankheitsvorhersage.',
      '4. Die Ergebnisse stellen keine klinische Diagnose dar und dürfen nicht eigenständig für Therapie-, Präventions- oder Diagnoseentscheidungen genutzt werden. Maßgeblich ist stets die ärztliche Beurteilung.',
      '5. Möglicherweise deckt der Test nicht alle mit den untersuchten Merkmalen assoziierten Genvarianten ab.',
      '6. Aufgrund technologischer Grenzen und individueller biologischer Unterschiede sind falsch-positive oder falsch-negative Ergebnisse trotz Einhaltung aller Standards nicht vollständig auszuschließen.',
      '7. Berichtsinhalte werden mit dem wissenschaftlichen Fortschritt fortlaufend optimiert und stellen eine Momentaufnahme aktueller Möglichkeiten dar.',
      '8. Dieser Service richtet sich an die gesunde Allgemeinbevölkerung zur genetischen Orientierung und nicht an Patientinnen und Patienten mit diagnostizierten oder vermuteten Erkrankungen.',
    ],
    riskLegend: {
      increased: '↑ Zeigt an, dass dieser Locus das Krankheitsrisiko erhöht',
      normal: '— Zeigt ein normales Risiko an diesem Locus an',
      decreased: '↓ Zeigt an, dass dieser Locus das Krankheitsrisiko senkt',
    },
  },
  ru: {
    detectionNotes: [
      '1. Признаки человека формируются под совместным влиянием генетики, образа жизни и внешней среды. Результаты теста отражают лишь часть генетических факторов; итоговая интерпретация опирается на цитируемую научную литературу.',
      '2. Поскольку анализ учитывает только генетический уровень без внешних факторов, статус «Повышенный» не означает неизбежного заболевания, а «Пониженный» не гарантирует его отсутствия.',
      '3. Результаты показывают лишь статистическую связь между признаками и генами и не являются медицинским диагнозом. Для клинической диагностики обратитесь к профильному врачу.',
      '4. По мере развития науки результаты могут уточняться. Данный отчёт служит поэтапным справочным материалом согласно текущим стандартам.',
    ],
    limitations: [
      '1. Основным методом анализа являются полногеномные ассоциативные исследования (GWAS), отражающие статистическую корреляцию, а не абсолютную причинно-следственную связь.',
      '2. Негенетические факторы (среда, вес, пол, питание, сопутствующие заболевания) могут вызывать расхождения между генетической оценкой и реальной клинической картиной.',
      '3. Без учёта образа жизни и внешней среды показатели отражают только генетический профиль и не могут однозначно предсказывать развитие заболевания.',
      '4. Результаты носят научно-справочный характер и не заменяют медицинский диагноз или врачебные решения. При расхождениях приоритет всегда остаётся за мнением лечащего врача.',
      '5. Тест может охватывать не все генетические варианты, связанные с рассматриваемыми состояниями.',
      '6. С учётом ограничений современных технологий и индивидуальной биологии возможны ложноположительные или ложноотрицательные результаты даже при строгом соблюдении протоколов.',
      '7. Содержание отчёта может совершенствоваться по мере научных открытий и отражает текущий уровень знаний.',
      '8. Сервис предназначен для условно здоровых людей в ознакомительных целях и не используется для постановки диагноза при подозрении на заболевание.',
    ],
    riskLegend: {
      increased: '↑ Указывает, что данный локус повышает риск заболевания',
      normal: '— Указывает на обычный (базовый) риск в данном локусе',
      decreased: '↓ Указывает, что данный локус снижает риск заболевания',
    },
  },
  pt: {
    detectionNotes: [
      '1. Os traços humanos são influenciados conjuntamente pela genética, estilo de vida e fatores ambientais. O teste explica apenas parte dos fatores genéticos; a interpretação final baseia-se na literatura científica citada.',
      '2. Como a análise avalia apenas o nível genético sem considerar fatores externos, um resultado de «Risco elevado» não significa desenvolvimento certo da doença, nem «Risco reduzido» garante sua ausência.',
      '3. Os resultados indicam apenas associação entre características e genes testados, não equivalendo a um diagnóstico médico. Para diagnóstico clínico, consulte um especialista.',
      '4. Os resultados podem ser atualizados conforme o avanço científico. O conteúdo atual serve como referência por etapas sob os padrões vigentes.',
    ],
    limitations: [
      '1. O Estudo de Associação Genômica Ampla (GWAS) é o principal método analítico utilizado, refletindo correlação estatística e não causalidade absoluta.',
      '2. Fatores não genéticos (ambiente, peso, sexo, dieta, doenças pré-existentes) podem gerar discrepâncias entre o resultado genético e a apresentação clínica real.',
      '3. Sem considerar estilo de vida e ambiente, os valores refletem apenas avaliação genética e não permitem prever com certeza a ocorrência ou ausência da doença.',
      '4. Os resultados destinam-se apenas à referência em pesquisa e não substituem diagnóstico médico nem decisões clínicas. A conduta do médico assistente prevalece sempre.',
      '5. Os resultados podem não abranger todas as variantes genéticas associadas aos itens avaliados.',
      '6. Dadas as limitações tecnológicas atuais e diferenças biológicas individuais, resultados falso-positivos ou falso-negativos podem ocorrer mesmo cumprindo todos os protocolos.',
      '7. O conteúdo do relatório pode ser continuamente aprimorado com novas descobertas científicas.',
      '8. Este serviço destina-se à população geral saudável para compreensão genética, não sendo indicado para diagnóstico de doenças suspeitas ou confirmadas.',
    ],
    riskLegend: {
      increased: '↑ Indica que este locus aumenta o risco de doença',
      normal: '— Indica risco normal neste locus',
      decreased: '↓ Indica que este locus reduz o risco de doença',
    },
  },
};

export function getLocalizedReadingGuide(
  kb: KnowledgeBase,
  locale: LocaleCode
): ReadingGuideData {
  if (locale === 'zh' || locale === 'en') {
    return kb.readingGuide;
  }
  return READING_GUIDE_BY_LOCALE[locale] ?? kb.readingGuide;
}
