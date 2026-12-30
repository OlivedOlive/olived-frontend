/** The words of the calendar that the browser cannot say by itself (the months, the days and "today" come from Intl). */
type Words = { month: string; day: string; previous: string; next: string; clear: string };
const words = (month: string, day: string, previous: string, next: string, clear: string): Words => ({ month, day, previous, next, clear });

export const DATE_WORDS: Record<string, Words> = {
  en: words("Choose a month", "Choose a day", "Previous", "Next", "Clear"),
  fr: words("Choisir un mois", "Choisir un jour", "Précédent", "Suivant", "Effacer"),
  de: words("Monat wählen", "Tag wählen", "Zurück", "Weiter", "Löschen"),
  es: words("Elegir un mes", "Elegir un día", "Anterior", "Siguiente", "Borrar"),
  it: words("Scegliere un mese", "Scegliere un giorno", "Precedente", "Successivo", "Cancella"),
  pt: words("Escolher um mês", "Escolher um dia", "Anterior", "Seguinte", "Limpar"),
  nl: words("Kies een maand", "Kies een dag", "Vorige", "Volgende", "Wissen"),
  tr: words("Bir ay seçin", "Bir gün seçin", "Önceki", "Sonraki", "Temizle"),
  ar: words("اختيار الشهر", "اختيار اليوم", "السابق", "التالي", "مسح"),
  ja: words("月を選択", "日付を選択", "前へ", "次へ", "クリア"),
  ru: words("Выберите месяц", "Выберите день", "Назад", "Вперёд", "Очистить"),
  "zh-Hant": words("選擇月份", "選擇日期", "上一個", "下一個", "清除"),
  "zh-Hans": words("选择月份", "选择日期", "上一个", "下一个", "清除"),
  ko: words("월 선택", "날짜 선택", "이전", "다음", "지우기"),
};
