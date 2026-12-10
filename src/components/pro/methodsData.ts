import type { LocaleCode } from '../../i18n/locales';

/**
 * OncoLocus Pro — Methods & QC data, localStorage persistence, and VCF Germline QC evaluator.
 * Strictly isolated to Pro (Research) edition; never imported by ConsumerApp.
 */

export const METHODS_APPENDIX_STORAGE_KEY = 'oncolocus_pro_append_methods_pdf';
const METHODS_PREF_EVENT = 'oncolocus:methods-appendix-change';

export type VcfQcSeverity = 'pass' | 'warn' | 'fail';

export type VcfQcReasonCode =
  | 'fail_depth_quality'
  | 'warn_chip_mosaic'
  | 'pass_het_germline'
  | 'pass_hom_germline'
  | 'warn_low_vaf_ref'
  | 'warn_skewed_vaf'
  | 'warn_borderline_dq';

export interface VcfQcEvaluation {
  severity: VcfQcSeverity;
  reasonCode: VcfQcReasonCode;
  vaf: number;
  refAd: number;
  inferredGenotype: '0/0' | '0/1' | '1/1' | './.';
  failedDepth: boolean;
  failedQuality: boolean;
}

export interface HardFilterRule {
  id: 'qd' | 'fs' | 'mq' | 'mqrs' | 'rprs';
  metric: string;
  threshold: string;
  fullName: string;
  action: 'FILTER';
}

export const GATK4_SNP_HARD_FILTERS: readonly HardFilterRule[] = [
  {
    id: 'qd',
    metric: 'QD',
    threshold: '< 2.0',
    fullName: 'QualByDepth',
    action: 'FILTER',
  },
  {
    id: 'fs',
    metric: 'FS',
    threshold: '> 60.0',
    fullName: 'FisherStrand',
    action: 'FILTER',
  },
  {
    id: 'mq',
    metric: 'MQ',
    threshold: '< 40.0',
    fullName: 'RMSMappingQuality',
    action: 'FILTER',
  },
  {
    id: 'mqrs',
    metric: 'MQRankSum',
    threshold: '< -12.5',
    fullName: 'MappingQualityRankSumTest',
    action: 'FILTER',
  },
  {
    id: 'rprs',
    metric: 'ReadPosRankSum',
    threshold: '< -8.0',
    fullName: 'ReadPosRankSumTest',
    action: 'FILTER',
  },
] as const;

export interface VcfPreset {
  id: 'germline_het' | 'germline_hom' | 'chip_warn' | 'low_cov_fail';
  dp: number;
  gq: number;
  altAd: number;
}

export const VCF_QC_PRESETS: readonly VcfPreset[] = [
  { id: 'germline_het', dp: 68, gq: 99, altAd: 34 },
  { id: 'germline_hom', dp: 72, gq: 99, altAd: 70 },
  { id: 'chip_warn', dp: 80, gq: 95, altAd: 14 },
  { id: 'low_cov_fail', dp: 14, gq: 15, altAd: 7 },
] as const;

/**
 * Evaluate Germline VCF site reliability against clinical WES QC criteria:
 * - FAIL: DP < 20 or GQ < 20
 * - WARN (CHIP / Mosaic): VAF in [0.10, 0.25]
 * - PASS: DP >= 30, GQ >= 30, and (0.35 <= VAF <= 0.65 or VAF >= 0.85)
 * - Intermediate edge states receive explicit advisory WARN classifications.
 */
export function evaluateVcfGermlineQc(dpRaw: number, gqRaw: number, altAdRaw: number): VcfQcEvaluation {
  const dp = Math.max(0, Math.round(Number.isFinite(dpRaw) ? dpRaw : 0));
  const gq = Math.max(0, Math.min(99, Math.round(Number.isFinite(gqRaw) ? gqRaw : 0)));
  const altAd = Math.max(0, Math.min(dp, Math.round(Number.isFinite(altAdRaw) ? altAdRaw : 0)));
  const refAd = Math.max(0, dp - altAd);
  const vaf = dp > 0 ? altAd / dp : 0;

  const failedDepth = dp < 20;
  const failedQuality = gq < 20;

  if (failedDepth || failedQuality) {
    return {
      severity: 'fail',
      reasonCode: 'fail_depth_quality',
      vaf,
      refAd,
      inferredGenotype: './.',
      failedDepth,
      failedQuality,
    };
  }

  if (vaf >= 0.10 && vaf <= 0.25) {
    return {
      severity: 'warn',
      reasonCode: 'warn_chip_mosaic',
      vaf,
      refAd,
      inferredGenotype: '0/1',
      failedDepth: false,
      failedQuality: false,
    };
  }

  const isHetPassVaf = vaf >= 0.35 && vaf <= 0.65;
  const isHomPassVaf = vaf >= 0.85;

  if (dp >= 30 && gq >= 30 && isHetPassVaf) {
    return {
      severity: 'pass',
      reasonCode: 'pass_het_germline',
      vaf,
      refAd,
      inferredGenotype: '0/1',
      failedDepth: false,
      failedQuality: false,
    };
  }

  if (dp >= 30 && gq >= 30 && isHomPassVaf) {
    return {
      severity: 'pass',
      reasonCode: 'pass_hom_germline',
      vaf,
      refAd,
      inferredGenotype: '1/1',
      failedDepth: false,
      failedQuality: false,
    };
  }

  if (vaf < 0.10) {
    return {
      severity: 'warn',
      reasonCode: 'warn_low_vaf_ref',
      vaf,
      refAd,
      inferredGenotype: '0/0',
      failedDepth: false,
      failedQuality: false,
    };
  }

  if (isHetPassVaf || isHomPassVaf) {
    return {
      severity: 'warn',
      reasonCode: 'warn_borderline_dq',
      vaf,
      refAd,
      inferredGenotype: isHomPassVaf ? '1/1' : '0/1',
      failedDepth: false,
      failedQuality: false,
    };
  }

  return {
    severity: 'warn',
    reasonCode: 'warn_skewed_vaf',
    vaf,
    refAd,
    inferredGenotype: vaf > 0.65 ? '1/1' : '0/1',
    failedDepth: false,
    failedQuality: false,
  };
}

export interface StandardizedMethodsEntry {
  title: string;
  body: string;
  compact: string;
}

/**
 * Full 10-locale standardized Methods statements — typed as Record<LocaleCode, ...>
 * so every supported UI language renders a native, publication-grade Methods declaration.
 */
export const STANDARD_METHODS_TEXT: Record<LocaleCode, StandardizedMethodsEntry> = {
  zh: {
    title: '胚系变异检测与注释标准化方法学声明',
    body:
      '外周血基因组 DNA 经文库构建及目标区域捕获后行胚系全外显子组测序（Germline WES）。原始测序读段经接头修剪与低质量过滤后，使用 BWA-MEM 比对至人类参考基因组 GRCh38（hg38），并完成排序、PCR 重复标记及碱基质量分数重校准（BQSR）。胚系单核苷酸变异（SNP）与小片段插入缺失采用 GATK4 HaplotypeCaller 在 GVCF 模式下联合分型，并依据 Broad GATK4 Germline SNP Hard-Filter 经验阈值（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）及位点覆盖度/基因型质量标准（DP ≥ 30、GQ ≥ 30、典型杂合 VAF 0.35–0.65 或纯合 ≥ 0.85；VAF 0.10–0.25 需排查克隆性造血 CHIP 或嵌合）进行严格质控。通过质控的位点于本地离线环境锚定至 GRCh38 正链（+）坐标，结合 dbSNP、ClinVar 及经同行评议的 GWAS 统计证据完成注释与溯源核对。所有 GWAS 常见易感多态（低外显率）结果仅用于风险分层参考，不替代 ClinVar / ACMG 高外显率致病突变临床诊断。',
    compact:
      '外周血胚系 WES 测序读段经 BWA-MEM 比对至 GRCh38（hg38）参考基因组，采用 GATK4 HaplotypeCaller 检测胚系变异并执行 Hard-Filter（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）与深度/质量质控（DP ≥ 30、GQ ≥ 30；VAF 0.10–0.25 提示排查 CHIP/嵌合）。位点注释与正链（+）核验在本地离线环境对照 dbSNP、ClinVar 及 GWAS Catalog 完成；GWAS 易感位点（低外显率）不替代 ClinVar/ACMG 高外显率致病突变临床诊断。',
  },
  'zh-TW': {
    title: '胚系變異檢測與註解標準化方法學聲明',
    body:
      '周邊血基因體 DNA 經文庫建構與目標區域捕獲後執行胚系全外顯子體定序（Germline WES）。原始定序讀段經接頭修剪與低品質過濾後，使用 BWA-MEM 比對至人類參考基因體 GRCh38（hg38），並完成排序、PCR 重複標記與鹼基品質分數重校準（BQSR）。胚系單核苷酸變異（SNP）與小片段插入缺失採用 GATK4 HaplotypeCaller 於 GVCF 模式下聯合分型，並依據 Broad GATK4 Germline SNP Hard-Filter 經驗閾值（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）及位點覆蓋深度/基因型品質標準（DP ≥ 30、GQ ≥ 30、典型雜合 VAF 0.35–0.65 或純合 ≥ 0.85；VAF 0.10–0.25 須排查克隆性造血 CHIP 或嵌合）進行嚴格質控。通過質控的位點於本機離線環境錨定至 GRCh38 正鏈（+）座標，結合 dbSNP、ClinVar 及同儕審查 GWAS 統計證據完成註解與溯源核對。所有 GWAS 常見易感多態（低外顯率）結果僅供風險分層參考，不替代 ClinVar / ACMG 高外顯率致病突變之臨床診斷。',
    compact:
      '周邊血胚系 WES 讀段經 BWA-MEM 比對至 GRCh38（hg38），採用 GATK4 HaplotypeCaller 檢測胚系變異並執行 Hard-Filter（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）與深度/品質質控（DP ≥ 30、GQ ≥ 30；VAF 0.10–0.25 提示排查 CHIP/嵌合）。位點註解與正鏈（+）核驗於本機離線環境對照 dbSNP、ClinVar 及 GWAS Catalog 完成；GWAS 易感位點（低外顯率）不替代 ClinVar/ACMG 高外顯率致病突變臨床診斷。',
  },
  en: {
    title: 'Standardized Germline Variant Calling & Annotation Methods Statement',
    body:
      'Genomic DNA extracted from peripheral blood underwent library preparation, exome capture, and germline whole-exome sequencing (WES). Following adapter trimming and read quality filtering, sequencing reads were aligned to the human reference genome GRCh38 (hg38) using BWA-MEM, followed by coordinate sorting, duplicate marking, and base quality score recalibration (BQSR). Germline SNPs and indels were called using GATK4 HaplotypeCaller and filtered against GATK4 germline SNP hard-filter criteria (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) alongside site-level quality thresholds (DP ≥ 30, GQ ≥ 30, heterozygous VAF 0.35–0.65 or homozygous VAF ≥ 0.85; variants with VAF 0.10–0.25 flagged for clonal hematopoiesis of indeterminate potential [CHIP] or mosaicism review). Passing loci were harmonized to GRCh38 forward (+) strand coordinates and annotated offline against dbSNP, ClinVar, and peer-reviewed GWAS evidence. Low-penetrance GWAS susceptibility loci provide population risk stratification only and do not substitute for clinical ClinVar/ACMG interpretation of high-penetrance pathogenic variants.',
    compact:
      'Peripheral blood germline WES reads were aligned to GRCh38 (hg38) with BWA-MEM and called via GATK4 HaplotypeCaller using germline SNP hard filters (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) and site-level QC (DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25 flagged for CHIP/mosaicism). Loci were harmonized to GRCh38 (+) strand and annotated offline against dbSNP, ClinVar, and GWAS Catalog. Low-penetrance GWAS loci do not substitute for ClinVar/ACMG clinical diagnostics.',
  },
  ja: {
    title: '生殖細胞系列バリアント検出・注釈 標準化メソッド声明',
    body:
      '末梢血由来ゲノム DNA からライブラリー調製およびエクソーム濃縮を行い、生殖細胞系列全エクソーム解析（Germline WES）を実施した。アダプター除去および低品質リード除去後、BWA-MEM によりヒト参照ゲノム GRCh38（hg38）へアライメントし、座標ソート、PCR 重複マークおよび塩基品質スコア再較正（BQSR）を行った。生殖細胞系列 SNP および小規模インデルは GATK4 HaplotypeCaller により検出し、GATK4 Germline SNP Hard-Filter 基準（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）ならびにサイト別品質基準（DP ≥ 30、GQ ≥ 30、ヘテロ接合 VAF 0.35–0.65 またはホモ接合 ≥ 0.85；VAF 0.10–0.25 はクローン性造血 CHIP・モザイク精査対象）により品質管理を実施した。基準を満たした座位は完全オフライン環境下で GRCh38 正鎖（+）座標へ統一し、dbSNP・ClinVar および査読済み GWAS エビデンスと照合して注釈を付与した。低浸透率の GWAS 感受性多型は集団リスク層別化の参考指標であり、ClinVar / ACMG に基づく高浸透率病的バリアントの臨床診断を代替するものではない。',
    compact:
      '末梢血 Germline WES リードを BWA-MEM で GRCh38（hg38）へ整列し、GATK4 HaplotypeCaller と Hard-Filter（QD < 2.0、FS > 60.0、MQ < 40.0、MQRankSum < -12.5、ReadPosRankSum < -8.0）およびサイト QC（DP ≥ 30、GQ ≥ 30；VAF 0.10–0.25 は CHIP/モザイク精査）で選別した。オフライン環境で GRCh38 正鎖（+）へ統一し dbSNP・ClinVar・GWAS Catalog で注釈付与。低浸透率 GWAS 座位は ClinVar/ACMG 臨床診断の代替とならない。',
  },
  ko: {
    title: '생식세포 변이 검출 및 주석 표준화 방법론 서술문',
    body:
      '말초혈액 유전체 DNA로부터 라이브러리 제작 및 엑솜 포획을 수행한 뒤 생식세포 전장엑솜시퀀싱(Germline WES)을 시행하였다. 어댑터 트리밍 및 저품질 리드 필터링 후 BWA-MEM을 이용하여 인간 참조 유전체 GRCh38(hg38)에 정렬하고, 좌표 정렬, PCR 중복 표기 및 염기 품질 점수 재보정(BQSR)을 완료하였다. 생식세포 SNP 및 소규모 삽입·결실은 GATK4 HaplotypeCaller로 검출하였으며, GATK4 Germline SNP Hard-Filter 기준(QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0)과 사이트별 품질 기준(DP ≥ 30, GQ ≥ 30, 이형접합 VAF 0.35–0.65 또는 동형접합 ≥ 0.85; VAF 0.10–0.25는 클론성 조혈 CHIP 또는 모자이시즘 검토 대상)을 적용하여 엄격히 검증하였다. 통과한 유전자좌는 오프라인 로컬 환경에서 GRCh38 정방향(+) 가닥 좌표로 통일하고 dbSNP, ClinVar 및 동료 심사 GWAS 근거를 기준으로 주석 처리하였다. 저침투율 GWAS 감수성 다형성은 집단 위험도 층화 참고용이며 ClinVar/ACMG 고침투율 병원성 변이의 임상 진단을 대체하지 않는다.',
    compact:
      '말초혈액 Germline WES 리드를 BWA-MEM으로 GRCh38(hg38)에 정렬하고 GATK4 HaplotypeCaller 및 Hard-Filter(QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0)와 사이트 QC(DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25는 CHIP/모자이시즘 확인)를 적용하였다. 오프라인 환경에서 GRCh38(+) 좌표로 통일해 dbSNP·ClinVar·GWAS Catalog로 주석 처리하였으며, 저침투율 GWAS 좌위는 ClinVar/ACMG 임상 진단을 대체하지 않는다.',
  },
  es: {
    title: 'Declaración metodológica estandarizada de detección y anotación germinal',
    body:
      'El ADN genómico extraído de sangre periférica se sometió a preparación de librerías, captura exómica y secuenciación germinal del exoma completo (Germline WES). Tras el recorte de adaptadores y el filtrado de calidad, las lecturas se alinearon al genoma de referencia humano GRCh38 (hg38) mediante BWA-MEM, seguido de ordenación por coordenadas, marcado de duplicados y recalibración de puntuaciones de calidad de bases (BQSR). Los SNP e indels germinales se identificaron con GATK4 HaplotypeCaller y se filtraron mediante los umbrales duros de GATK4 para SNP germinales (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) junto con criterios de calidad por sitio (DP ≥ 30, GQ ≥ 30, VAF heterocigota 0.35–0.65 u homocigota ≥ 0.85; VAF 0.10–0.25 marcada para revisión de hematopoyesis clonal CHIP o mosaicismo). Los loci aprobados se armonizaron a la hebra directa (+) de GRCh38 y se anotaron sin conexión frente a dbSNP, ClinVar y evidencia GWAS revisada por pares. Los loci de susceptibilidad GWAS de baja penetrancia solo orientan la estratificación poblacional del riesgo y no sustituyen el diagnóstico clínico ClinVar/ACMG de variantes patogénicas de alta penetrancia.',
    compact:
      'Las lecturas de Germline WES en sangre periférica se alinearon a GRCh38 (hg38) con BWA-MEM y se llamaron mediante GATK4 HaplotypeCaller aplicando Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) y QC por sitio (DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25 marcada por posible CHIP/mosaicismo). Los loci se armonizaron a GRCh38 (+) y se anotaron sin conexión con dbSNP, ClinVar y GWAS Catalog; los loci GWAS de baja penetrancia no sustituyen el diagnóstico clínico ClinVar/ACMG.',
  },
  fr: {
    title: 'Déclaration méthodologique standardisée de détection et d’annotation germinale',
    body:
      'L’ADN génomique extrait du sang périphérique a fait l’objet d’une préparation de banques, d’une capture exonique et d’un séquençage germinal de l’exome entier (Germline WES). Après rognage des adaptateurs et filtrage qualité, les lectures ont été alignées sur le génome de référence humain GRCh38 (hg38) à l’aide de BWA-MEM, suivi d’un tri par coordonnées, du marquage des duplicats et de la recalibration des scores de qualité de bases (BQSR). Les SNP et indels germinaux ont été appelés par GATK4 HaplotypeCaller et filtrés selon les seuils stricts GATK4 Germline SNP Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) ainsi que les critères de qualité par site (DP ≥ 30, GQ ≥ 30, VAF hétérozygote 0.35–0.65 ou homozygote ≥ 0.85 ; VAF 0.10–0.25 signalée pour exclure une hématopoïèse clonale CHIP ou un mosaïcisme). Les loci validés ont été harmonisés sur le brin direct (+) de GRCh38 et annotés hors ligne à partir de dbSNP, ClinVar et des données GWAS évaluées par les pairs. Les loci de susceptibilité GWAS à faible pénétrance servent uniquement à la stratification du risque et ne remplacent pas le diagnostic clinique ClinVar/ACMG des variants pathogènes à forte pénétrance.',
    compact:
      'Les lectures Germline WES sur sang périphérique ont été alignées sur GRCh38 (hg38) via BWA-MEM puis appelées par GATK4 HaplotypeCaller avec Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) et QC par site (DP ≥ 30, GQ ≥ 30 ; VAF 0.10–0.25 signalée pour CHIP/mosaïcisme). Harmonisation sur le brin GRCh38 (+) et annotation hors ligne dbSNP/ClinVar/GWAS Catalog. Les loci GWAS à faible pénétrance ne remplacent pas le diagnostic clinique ClinVar/ACMG.',
  },
  de: {
    title: 'Standardisierte Methodenerklärung zur Keimbahn-Variantendetektion und Annotation',
    body:
      'Genomische DNA aus peripherem Blut wurde nach Bibliothekspräparation und Exom-Anreicherung mittels Keimbahn-Gesamtexom-Sequenzierung (Germline WES) analysiert. Nach Adapter-Trimming und Qualitätsfilterung wurden die Reads mit BWA-MEM gegen das humane Referenzgenom GRCh38 (hg38) aligniert, gefolgt von Koordinatensortierung, Duplikatmarkierung und Basenqualitäts-Rekalibrierung (BQSR). Keimbahn-SNPs und kleine Indels wurden mit GATK4 HaplotypeCaller detektiert und anhand der GATK4-Germline-SNP-Hard-Filter-Grenzwerte (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) sowie standortbezogener QC-Schwellen (DP ≥ 30, GQ ≥ 30, heterozygote VAF 0.35–0.65 bzw. homozygote VAF ≥ 0.85; VAF 0.10–0.25 als Hinweis auf klonale Hämatopoese [CHIP] oder Mosaizismus) gefiltert. Bestandene Loci wurden offline auf den GRCh38-Vorwärtsstrang (+) harmonisiert und gegen dbSNP, ClinVar sowie begutachtete GWAS-Evidenz annotiert. Niedrigpenetrante GWAS-Suszeptibilitätsloci dienen ausschließlich der Risikostratifizierung und ersetzen keine klinische ClinVar/ACMG-Diagnostik hochpenetranter pathogener Varianten.',
    compact:
      'Germline-WES-Reads aus peripherem Blut wurden mittels BWA-MEM auf GRCh38 (hg38) aligniert und mit GATK4 HaplotypeCaller unter Anwendung der Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) und Standort-QC (DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25 CHIP-/Mosaik-Hinweis) ausgewertet. Offline-Harmonisierung auf GRCh38 (+) und Annotation mit dbSNP, ClinVar und GWAS Catalog; niedrigpenetrante GWAS-Loci ersetzen keine ClinVar/ACMG-Diagnostik.',
  },
  ru: {
    title: 'Стандартизированное описание методологии выявления и аннотации герминальных вариантов',
    body:
      'Геномная ДНК, выделенная из периферической крови, прошла подготовку библиотек, обогащение экзома и герминальное полноэкзомное секвенирование (Germline WES). После удаления адаптеров и фильтрации низкокачественных прочтений риды были выровнены на референсный геном человека GRCh38 (hg38) с помощью BWA-MEM, затем выполнены сортировка по координатам, маркировка ПЦР-дубликатов и рекалибровка оценок качества оснований (BQSR). Герминальные SNP и короткие инделы определены с помощью GATK4 HaplotypeCaller с применением жёстких фильтров GATK4 Germline SNP Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) и порогов качества на уровне сайта (DP ≥ 30, GQ ≥ 30, гетерозиготная VAF 0.35–0.65 или гомозиготная ≥ 0.85; VAF 0.10–0.25 помечается для исключения клонального гемопоэза CHIP или мозаицизма). Прошедшие QC локусы гармонизированы на прямую цепь (+) GRCh38 и аннотированы офлайн по dbSNP, ClinVar и рецензируемым данным GWAS. Низкопенетрантные локусы предрасположенности GWAS предназначены только для стратификации популяционного риска и не заменяют клиническую диагностику высокопенетрантных патогенных вариантов по ClinVar/ACMG.',
    compact:
      'Риды Germline WES из периферической крови выровнены на GRCh38 (hg38) через BWA-MEM и проанализированы GATK4 HaplotypeCaller с Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) и сайт-QC (DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25 — проверка на CHIP/мозаицизм). Гармонизация на прямую цепь GRCh38 (+) и офлайн-аннотация по dbSNP, ClinVar и GWAS Catalog; низкопенетрантные локусы GWAS не заменяют клиническую диагностику ClinVar/ACMG.',
  },
  pt: {
    title: 'Declaração metodológica padronizada de chamada e anotação de variantes germinativas',
    body:
      'O DNA genômico extraído de sangue periférico passou por preparo de bibliotecas, captura exômica e sequenciamento germinativo de exoma completo (Germline WES). Após remoção de adaptadores e filtragem de qualidade, as leituras foram alinhadas ao genoma de referência humano GRCh38 (hg38) usando BWA-MEM, seguido de ordenação por coordenadas, marcação de duplicatas e recalibração das pontuações de qualidade de bases (BQSR). SNPs e indels germinativos foram identificados com GATK4 HaplotypeCaller e filtrados pelos critérios rígidos GATK4 Germline SNP Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) combinados a limiares de qualidade por sítio (DP ≥ 30, GQ ≥ 30, VAF heterozigota 0.35–0.65 ou homozigota ≥ 0.85; VAF 0.10–0.25 sinalizada para investigação de hematopoiese clonal CHIP ou mosaicismo). Os loci aprovados foram harmonizados à fita direta (+) GRCh38 e anotados offline com dbSNP, ClinVar e evidências GWAS revisadas por pares. Loci de suscetibilidade GWAS de baixa penetrância oferecem apenas estratificação populacional de risco e não substituem o diagnóstico clínico ClinVar/ACMG de variantes patogênicas de alta penetrância.',
    compact:
      'Leituras de Germline WES em sangue periférico foram alinhadas ao GRCh38 (hg38) com BWA-MEM e chamadas por GATK4 HaplotypeCaller usando Hard-Filter (QD < 2.0, FS > 60.0, MQ < 40.0, MQRankSum < -12.5, ReadPosRankSum < -8.0) e QC por sítio (DP ≥ 30, GQ ≥ 30; VAF 0.10–0.25 sinalizada para CHIP/mosaicismo). Loci harmonizados na fita GRCh38 (+) e anotados offline contra dbSNP, ClinVar e GWAS Catalog; loci GWAS de baixa penetrância não substituem o diagnóstico clínico ClinVar/ACMG.',
  },
};

export function readAppendMethodsPref(): boolean {
  try {
    return window.localStorage.getItem(METHODS_APPENDIX_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeAppendMethodsPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(METHODS_APPENDIX_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors in restricted offline contexts.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<boolean>(METHODS_PREF_EVENT, { detail: enabled }));
  }
}

export function subscribeAppendMethodsPref(listener: (enabled: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (event: Event) => {
    const custom = event as CustomEvent<boolean>;
    if (typeof custom.detail === 'boolean') {
      listener(custom.detail);
    } else {
      listener(readAppendMethodsPref());
    }
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === METHODS_APPENDIX_STORAGE_KEY) {
      listener(event.newValue === 'true');
    }
  };
  window.addEventListener(METHODS_PREF_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(METHODS_PREF_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
