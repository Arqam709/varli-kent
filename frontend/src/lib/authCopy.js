// Keep the account introduction independent of the password recovery page.
const vkAccountPanels = {
  tr: [
    ['Varlı Kent’e hoş geldiniz', 'Favorilerinize ve ekibimizle yaptığınız görüşmelere tek yerden ulaşın.'],
    ['Varlı Kent’e katılın', 'Beğendiğiniz ilanları kaydedin. Mimarlıktan renovasyona, projenizi ekibimizle görüşün.'],
  ],
  en: [
    ['Welcome to Varlı Kent', 'Find your favourites and conversations with our team in one place.'],
    ['Join Varlı Kent', 'Save listings you like and talk to our team about your project, from design to renovation.'],
  ],
  de: [
    ['Willkommen bei Varlı Kent', 'Hier finden Sie Ihre Favoriten und Ihre Gespräche mit unserem Team.'],
    ['Ihr Konto bei Varlı Kent', 'Speichern Sie interessante Angebote und besprechen Sie Ihr Projekt mit uns, vom Entwurf bis zur Renovierung.'],
  ],
  ar: [
    ['أهلاً بكم في فارلي كنت', 'تجدون هنا مفضلاتكم ومحادثاتكم مع فريقنا في مكان واحد.'],
    ['انضموا إلى فارلي كنت', 'احفظوا العقارات التي تعجبكم وناقشوا مشروعكم مع فريقنا، من التصميم المعماري إلى التجديد.'],
  ],
  es: [
    ['Le damos la bienvenida a Varlı Kent', 'Encuentre sus favoritos y sus conversaciones con nuestro equipo en un solo lugar.'],
    ['Únase a Varlı Kent', 'Guarde los anuncios que le interesen y hable con nuestro equipo sobre su proyecto, desde el diseño hasta la reforma.'],
  ],
  ru: [
    ['Добро пожаловать в Varlı Kent', 'Избранные объявления и переписка с нашей командой собраны в одном месте.'],
    ['Ваш аккаунт Varlı Kent', 'Сохраняйте понравившиеся объявления и обсуждайте с нами свой проект — от архитектуры до ремонта.'],
  ],
  zh: [
    ['欢迎来到 Varlı Kent', '在这里查看您的收藏和与我们团队的对话。'],
    ['加入 Varlı Kent', '收藏您喜欢的房源，与我们的团队讨论建筑设计、翻新等项目需求。'],
  ],
  ja: [
    ['Varlı Kent へようこそ', 'お気に入りの物件や担当者とのやり取りをまとめて確認できます。'],
    ['Varlı Kent に登録', '気になる物件を保存し、建築設計からリノベーションまで、担当者にご相談ください。'],
  ],
}

export function authPoster(language, register) {
  return vkAccountPanels[language]?.[register ? 1 : 0]
}
