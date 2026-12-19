// The API can store a lead before waiting for the email notification.
// A missing acknowledgement is not evidence that the request was lost.
// Do not replay a non-idempotent submission automatically.
export const contactOptions = { timeout: 60000 }

const unconfirmed = {
  tr: 'Talebinizin ulaştığını doğrulayamadık. Bilgileriniz bu formda duruyor. Tekrar göndermeden önce lütfen bizi arayın.',
  en: 'We couldn’t confirm delivery. Your details are still in the form. Please call us before sending again.',
  de: 'Wir konnten den Eingang nicht bestätigen. Ihre Angaben stehen noch im Formular. Bitte rufen Sie uns vor dem erneuten Senden an.',
  ar: 'تعذّر تأكيد استلام طلبك. لا تزال بياناتك في النموذج. يُرجى الاتصال بنا قبل إعادة الإرسال.',
  ru: 'Не удалось подтвердить получение заявки. Ваши данные остались в форме. Перед повторной отправкой позвоните нам.',
  es: 'No pudimos confirmar la recepción. Tus datos siguen en el formulario. Llámanos antes de volver a enviarlo.',
  zh: '暂时无法确认是否收到您的请求。信息仍保留在表单中，请先致电我们，再决定是否重新提交。',
  ja: 'お問い合わせの受信を確認できませんでした。入力内容はフォームに残っています。再送信の前にお電話ください。',
  ur: 'ہم آپ کی درخواست موصول ہونے کی تصدیق نہیں کر سکے۔ آپ کی معلومات فارم میں موجود ہیں۔ دوبارہ بھیجنے سے پہلے ہمیں فون کریں۔',
}

export function deliveryUncertain(error) {
  return ['ECONNABORTED', 'ETIMEDOUT', 'ERR_NETWORK'].includes(error?.code) ||
    [502, 503, 504].includes(error?.response?.status)
}

export const deliveryNotice = language => unconfirmed[language] || unconfirmed.en
