// Lobi çalışma konusu etiketleri. Etiketler LOBİYE aittir (kurucu seçer, en fazla 3); katılımcı
// profillerinden türetilmez. [anahtar, ad, alternatif adlar]. Anahtarlar sabittir; sunucudaki liste
// (doğrulama ve alternatif adlarla arama): private.topic_tags
// (supabase/migrations/20261201100000_catalogs_and_topic_tags.sql). Katalog değişirse yeni migration gerekir.

export const MAX_TOPIC_TAGS = 3

const CATEGORIES = [
  [
    'Temel dersler',
    [
      ['mathematics', 'Matematik', ['Math', 'Mat']],
      ['calculus_1', 'Calculus I', ['Calculus 1', 'Kalkülüs 1', 'Analiz 1', 'MATH 119', 'Calc 1']],
      ['calculus_2', 'Calculus II', ['Calculus 2', 'Kalkülüs 2', 'Analiz 2', 'MATH 120', 'Calc 2']],
      ['linear_algebra', 'Lineer Cebir', ['Linear Algebra', 'Doğrusal Cebir']],
      ['differential_equations', 'Diferansiyel Denklemler', ['Differential Equations', 'ODE', 'Diff Eq']],
      ['physics_1', 'Fizik I', ['Fizik 1', 'Physics 1', 'Physics I']],
      ['physics_2', 'Fizik II', ['Fizik 2', 'Physics 2', 'Physics II']],
      ['chemistry', 'Kimya', ['Chemistry', 'General Chemistry']],
      ['statistics', 'İstatistik', ['Statistics', 'Stat']],
      ['probability', 'Olasılık', ['Probability', 'Olasılık ve İstatistik']],
      ['discrete_math', 'Ayrık Matematik', ['Discrete Mathematics', 'Discrete Math', 'Kesikli Matematik']],
    ],
  ],
  [
    'Mühendislik bölümleri',
    [
      ['dept_computer_eng', 'Bilgisayar Mühendisliği', ['CNG', 'CENG', 'CSE', 'CMPE', 'Computer Engineering']],
      ['dept_computer_science', 'Bilgisayar Bilimleri', ['CS', 'Computer Science']],
      ['dept_electrical_eng', 'Elektrik-Elektronik Mühendisliği', ['EEE', 'EE', 'Elektrik Elektronik', 'Electrical Engineering']],
      ['dept_aerospace_eng', 'Havacılık ve Uzay Mühendisliği', ['ASE', 'AE', 'Aerospace Engineering']],
      ['dept_mechanical_eng', 'Makine Mühendisliği', ['ME', 'Mechanical Engineering']],
      ['dept_industrial_eng', 'Endüstri Mühendisliği', ['IE', 'Industrial Engineering']],
      ['dept_civil_eng', 'İnşaat Mühendisliği', ['CE', 'Civil Engineering']],
      ['dept_software_eng', 'Yazılım Mühendisliği', ['SE', 'Software Engineering']],
      ['dept_chemical_eng', 'Kimya Mühendisliği', ['CHE', 'Chemical Engineering']],
      ['dept_mechatronics_eng', 'Mekatronik Mühendisliği', ['Mechatronics']],
      ['dept_biomedical_eng', 'Biyomedikal Mühendisliği', ['BME', 'Biomedical Engineering']],
      ['dept_ai_eng', 'Yapay Zekâ Mühendisliği', ['Yapay Zeka Mühendisliği', 'AI Engineering']],
      ['dept_materials_eng', 'Malzeme ve Metalurji Mühendisliği', ['METE', 'Metalurji', 'Materials Engineering']],
    ],
  ],
  [
    'Yazılım ve teknoloji',
    [
      ['programming', 'Programlama', ['Programming', 'Kodlama', 'Coding']],
      ['python', 'Python', ['Py']],
      ['c_lang', 'C', ['C dili', 'C programlama']],
      ['cpp', 'C++', ['CPP', 'C plus plus']],
      ['java', 'Java', []],
      ['javascript', 'JavaScript', ['JS']],
      ['react', 'React', ['React.js', 'ReactJS']],
      ['web_dev', 'Web Geliştirme', ['Web Development', 'Frontend', 'Backend']],
      ['data_structures', 'Veri Yapıları', ['Data Structures', 'DS']],
      ['algorithms', 'Algoritmalar', ['Algorithms', 'Algoritma']],
      ['databases', 'Veritabanları', ['Databases', 'Veritabanı', 'SQL', 'DB']],
      ['ai', 'Yapay Zekâ', ['Yapay Zeka', 'AI', 'Artificial Intelligence']],
      ['machine_learning', 'Makine Öğrenmesi', ['Machine Learning', 'ML']],
      ['cyber_security', 'Siber Güvenlik', ['Cyber Security', 'Cybersecurity', 'Güvenlik']],
      ['data_science', 'Veri Bilimi', ['Data Science', 'Veri Analizi']],
    ],
  ],
  [
    'Mühendislik dersleri',
    [
      ['circuit_analysis', 'Devre Analizi', ['Circuit Analysis', 'Devre Teorisi']],
      ['electronics', 'Elektronik', ['Electronics']],
      ['digital_logic', 'Dijital Mantık', ['Digital Logic', 'Sayısal Tasarım', 'Lojik Devreler']],
      ['signals_systems', 'Sinyaller ve Sistemler', ['Signals and Systems', 'İşaretler ve Sistemler']],
      ['control_systems', 'Kontrol Sistemleri', ['Control Systems', 'Otomatik Kontrol']],
      ['thermodynamics', 'Termodinamik', ['Thermodynamics', 'Thermo']],
      ['fluid_mechanics', 'Akışkanlar Mekaniği', ['Fluid Mechanics']],
      ['statics', 'Statik', ['Statics']],
      ['dynamics', 'Dinamik', ['Dynamics']],
      ['strength_materials', 'Mukavemet', ['Strength of Materials', 'Mechanics of Materials']],
      ['materials_science', 'Malzeme Bilimi', ['Materials Science']],
    ],
  ],
  [
    'Genel çalışma',
    [
      ['english', 'İngilizce', ['English', 'IELTS', 'TOEFL', 'YDS']],
      ['yks', 'YKS', ['Üniversite sınavı']],
      ['tyt', 'TYT', []],
      ['ayt', 'AYT', []],
      ['kpss', 'KPSS', []],
      ['ales', 'ALES', []],
      ['project_dev', 'Proje Geliştirme', ['Proje', 'Project']],
      ['exam_prep', 'Sınava Hazırlık', ['Sınav', 'Final', 'Vize', 'Midterm']],
      ['research', 'Araştırma', ['Research', 'Tez', 'Makale']],
      ['general_study', 'Genel Çalışma', ['Ders çalışma', 'Study']],
    ],
  ],
]

export const TOPIC_TAGS = CATEGORIES.flatMap(([category, tags]) =>
  tags.map(([id, name, aliases]) => ({ id, name, aliases, category })),
)

const BY_ID = new Map(TOPIC_TAGS.map((tag) => [tag.id, tag]))
export const getTopicTag = (id) => BY_ID.get(id) ?? null
export const getTopicTagName = (id) => BY_ID.get(id)?.name ?? id

// Özel konu açıklaması girilmediğinde lobinin (zorunlu, 2–60 karakter) konu metni etiketlerden üretilir.
// Kartlar bu metni etiketlerin yanında tekrar göstermez.
export function topicTextFromTags(tags) {
  const text = tags.map(getTopicTagName).join(', ').slice(0, 60)
  return text.length >= 2 ? text : `Konu: ${text}`
}
