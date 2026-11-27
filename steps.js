const links = {
 leo: ['Открыть Leonardo.Ai', 'https://app.leonardo.ai/'],
 codex: ['Codex', 'https://openai.com/codex/'],
 qgis: ['QGIS', 'https://qgis.org/download/'],
 revit: ['Autodesk Revit', 'https://www.autodesk.com/products/revit/overview'],
 qplug: ['Плагин QGIS MCP', 'https://github.com/jtdub/qgis-mcp/releases'],
 qhelp: ['Настройка QGIS MCP', 'https://qgis-mcp.readthedocs.io/en/latest/admin/install/'],
 rplug: ['Плагин для Revit · LuDattilo', 'https://github.com/LuDattilo/revit-mcp-server/releases'],
 rhelp: ['Инструкция LuDattilo', 'https://github.com/LuDattilo/revit-mcp-server#quick-start'],
 map: ['Цех на карте', 'https://www.openstreetmap.org/way/85150510'],
 heights: ['Данные ArcticDEM', 'https://www.pgc.umn.edu/data/arcticdem/'],
 kit: ['Модель и спутник · ZIP', 'https://drive.google.com/file/d/1nq4y6QrpaOEpdb69YpLvqg6J8W00kUcz/view'],
 lesson: ['Открыть урок 21', 'https://novusarchitectus.ru/#u21']
};

const routes = {
 red: {
  name: 'Строим рельеф',
  subtitle: 'Codex, QGIS и Revit',
  steps: [
   {
    id: 'harness',
    title: 'С чем работаем',
    text: 'Покажу, как поставить модель цеха на берег Кольского залива. На ноутбуке уже открыты карта участка и модель здания.',
    art: 'flow',
    caption: 'Для самостоятельной работы ссылки на программы и плагины собраны в разделе «Файлы».'
   },
   {
    id: 'qgis',
    title: 'Находим цех на карте',
    text: 'Открываем участок в QGIS. На снимке находим длинный корпус у воды и сверяем форму причала с белой моделью.',
    art: 'pair',
    links: ['map'],
    caption: 'Мурманск · 68.973478° с. ш., 33.061577° в. д.'
   },
   {
    id: 'coordinate-rules',
    title: 'Берём высоты земли',
    text: 'Спутниковые данные включают крыши. Убираем их и восстанавливаем высоту земли под зданиями по соседним открытым точкам.',
    art: 'prompt',
    sample: 'В QGIS подготовь высоты суши в метрах. Исключи крыши и воду. Покажи береговую линию и диапазон высот на участке.',
    links: ['heights']
   },
   {
    id: 'lu-dattilo',
    title: 'Ставим цех на место',
    text: 'Открываем готовый цех в Revit. Перемещаем и поворачиваем его целиком, ориентируясь по четырём углам на карте.',
    art: 'prompt',
    sample: 'В копии проекта Revit собери цех в группу. Совмести углы здания с его контуром из QGIS и проверь, какой фасад обращён к воде.'
   },
   {
    id: 'terrain-transfer',
    title: 'Переносим рельеф в Revit',
    text: 'По точкам из QGIS строим поверхность земли. В Revit она называется топотелом. Кромку берега берём с карты.',
    art: 'prompt',
    sample: 'Создай в Revit топотело по высотам из QGIS. Ограничь его береговой линией, добавь воду отдельной поверхностью и покажи участок в 3D.'
   },
   {
    id: 'terrain-check',
    title: 'Сверяем результат',
    text: 'Берём одни и те же точки на карте и на поверхности Revit. В нашем проекте высоты во всех шести точках совпали до миллиметра.',
    art: 'checks',
    caption: 'Три из шести контрольных точек. Так проверяем перенос высот из карты в модель.'
   }
  ]
 },
 blue: {
  name: 'Создаём вид',
  subtitle: 'От белой модели до благоустройства',
  steps: [
   {
    id: 'camera',
    title: 'Выбираем точку съёмки',
    text: 'Выбираем вид сверху, в котором видны цех, берег и подход к воде.',
    image: 'model',
    caption: 'Первый исходник · геометрия и камера',
    links: ['kit']
   },
   {
    id: 'satellite',
    title: 'Добавляем спутниковый снимок',
    text: 'Находим на снимке тот же цех и причал. По ним сверяем, какая часть берега попадает в кадр.',
    image: 'satellite',
    links: ['leo'],
    caption: 'Второй исходник · берег, пути и соседние здания'
   },
   {
    id: 'generate',
    title: 'Получаем исходное состояние',
    text: 'Загружаем оба изображения в Leonardo.Ai. Просим сохранить здания и показать потёртые фасады и покрытие причала.',
    image: 'existing-state.png',
    links: ['leo'],
    caption: 'Пример автора · модель, спутник и сгенерированный вид',
    fullImage: true
   },
   {
    id: 'landscape',
    title: 'Обновляем территорию',
    text: 'Сохраняем цех и линию берега. Меняем покрытие, добавляем озеленение и сравниваем два вида.',
    art: 'states',
    links: ['leo'],
    caption: 'Два авторских примера с различающимися ракурсами'
   }
  ]
 }
};
