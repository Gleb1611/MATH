/* ============================================================
   НАСТРОЙКИ ИИ
   ИИ нужен для автоматических решений заданий.
   Пока apiKey пустой, ИИ выключен, а остальной сайт работает.

   ВАРИАНТ 1 (рекомендую): Google Gemini
     Есть бесплатный тариф и понимает картинки в заданиях.
     Ключ: https://aistudio.google.com/apikey
       provider: 'gemini',  model: 'gemini-2.5-flash'

   ВАРИАНТ 2: DeepSeek (платный, но очень дешёвый; картинки не читает)
       provider: 'openai',  baseUrl: 'https://api.deepseek.com',
       model: 'deepseek-reasoner',  vision: false

   ВАРИАНТ 3: OpenRouter (есть бесплатные модели, один ключ на много моделей)
       provider: 'openai',  baseUrl: 'https://openrouter.ai/api/v1',
       model: 'deepseek/deepseek-r1:free'  (название смотрите на openrouter.ai)

   ВАЖНО: ключ лежит прямо в файле, и любой, кто откроет сайт, сможет его
   увидеть. Для тестов это нормально, для реального сайта ключ нужно
   прятать на сервере.
   ============================================================ */

const AI = {
  provider: 'gemini',                  // 'gemini' или 'openai'
  apiKey: '',                          // <-- вставьте ключ сюда
  model: 'gemini-2.5-flash',
  baseUrl: 'https://api.deepseek.com', // только для provider: 'openai'
  vision: true,                        // умеет ли модель читать картинки
};
