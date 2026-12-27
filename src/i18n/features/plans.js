// Plan states on the pricing, tools and profile pages.
const kg = {
  planUi: {
    current: 'Учурдагы тарифиңиз',
    currentTag: 'Сиздин тариф',
    switchTo: (n) => `${n} тарифине которуу`,
    downgrade: 'Акысыз тарифке кайтуу',
    confirmDowngrade: 'Акысыз тарифке кайтасызбы? Pro мүмкүнчүлүктөрү ошол замат өчөт.',
    downgraded: 'Акысыз тарифке өттүңүз',
    until: (d) => `${d} чейин`,
    setupNeeded: 'Тарифти өзгөртүү үчүн supabase/upgrade.sql файлын Supabase SQL Editor’до иштетиңиз.',
    failed: 'Тарифти өзгөртүү мүмкүн болгон жок. Кайра аракет кылыңыз.',
    toolLocked: (n) => `«${n}» Pro жана Team тарифтеринде`,
    today: 'Бүгүн колдонулду',
    messages: 'Билдирүүлөр',
    images: 'Сүрөттөр',
  },
}

const ru = {
  planUi: {
    current: 'Ваш текущий тариф',
    currentTag: 'Ваш тариф',
    switchTo: (n) => `Перейти на ${n}`,
    downgrade: 'Вернуться на бесплатный',
    confirmDowngrade: 'Вернуться на бесплатный тариф? Возможности Pro отключатся сразу.',
    downgraded: 'Вы перешли на бесплатный тариф',
    until: (d) => `до ${d}`,
    setupNeeded: 'Чтобы менять тариф, выполните файл supabase/upgrade.sql в Supabase SQL Editor.',
    failed: 'Не удалось сменить тариф. Попробуйте ещё раз.',
    toolLocked: (n) => `«${n}» — в тарифах Pro и Team`,
    today: 'Использовано сегодня',
    messages: 'Сообщения',
    images: 'Изображения',
  },
}

const en = {
  planUi: {
    current: 'Your current plan',
    currentTag: 'Your plan',
    switchTo: (n) => `Switch to ${n}`,
    downgrade: 'Back to Free',
    confirmDowngrade: 'Go back to the free plan? Pro features switch off right away.',
    downgraded: 'You are on the free plan now',
    until: (d) => `until ${d}`,
    setupNeeded: 'To change plans, run supabase/upgrade.sql in the Supabase SQL Editor.',
    failed: 'Could not change the plan. Please try again.',
    toolLocked: (n) => `“${n}” is part of the Pro and Team plans`,
    today: 'Used today',
    messages: 'Messages',
    images: 'Images',
  },
}

export default { kg, ru, en }
