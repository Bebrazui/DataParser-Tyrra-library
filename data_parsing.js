const fs = require('fs');
const path = require('path');

module.exports = {
    register: function(interpreter) {
        
        // === ПАРСИНГ CSV ===
        
        // Чтение CSV файла
        interpreter.registerCommand('read_csv', async (args, scope) => {
            const filePath = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            try {
                const content = fs.readFileSync(filePath, 'utf8');
                const lines = content.split('\n').filter(line => line.trim());
                const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                
                const data = [];
                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                    const row = {};
                    headers.forEach((header, index) => {
                        row[header] = values[index] || '';
                    });
                    data.push(row);
                }
                
                scope.set(varName, data);
                interpreter.log(`CSV файл прочитан: ${data.length} строк, ${headers.length} колонок`);
            } catch (error) {
                interpreter.log(`Ошибка чтения CSV: ${error.message}`);
                scope.set(varName, []);
            }
        });
        
        // Запись CSV файла
        interpreter.registerCommand('write_csv', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const filePath = await interpreter.resolveValue(args[1], scope);
            
            try {
                if (data.length === 0) {
                    interpreter.log('Нет данных для записи');
                    return;
                }
                
                const headers = Object.keys(data[0]);
                let csvContent = headers.join(',') + '\n';
                
                for (const row of data) {
                    const values = headers.map(header => `"${row[header] || ''}"`);
                    csvContent += values.join(',') + '\n';
                }
                
                fs.writeFileSync(filePath, csvContent);
                interpreter.log(`CSV файл записан: ${filePath}`);
            } catch (error) {
                interpreter.log(`Ошибка записи CSV: ${error.message}`);
            }
        });
        
        // === ПАРСИНГ JSON ===
        
        // Парсинг JSON строки
        interpreter.registerCommand('parse_json', async (args, scope) => {
            const jsonString = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            try {
                const data = JSON.parse(jsonString);
                scope.set(varName, data);
                interpreter.log(`JSON успешно распарсен`);
            } catch (error) {
                interpreter.log(`Ошибка парсинга JSON: ${error.message}`);
                scope.set(varName, null);
            }
        });
        
        // Создание JSON строки
        interpreter.registerCommand('to_json', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            try {
                const jsonString = JSON.stringify(data, null, 2);
                scope.set(varName, jsonString);
                interpreter.log(`Данные преобразованы в JSON`);
            } catch (error) {
                interpreter.log(`Ошибка создания JSON: ${error.message}`);
                scope.set(varName, '');
            }
        });
        
        // === ПАРСИНГ XML ===
        
        // Простой парсинг XML
        interpreter.registerCommand('parse_xml', async (args, scope) => {
            const xmlString = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            try {
                // Простой XML парсер (базовый)
                const result = {};
                const tagRegex = /<(\w+)[^>]*>(.*?)<\/\1>/g;
                let match;
                
                while ((match = tagRegex.exec(xmlString)) !== null) {
                    const tagName = match[1];
                    const content = match[2].trim();
                    
                    if (!result[tagName]) {
                        result[tagName] = [];
                    }
                    result[tagName].push(content);
                }
                
                scope.set(varName, result);
                interpreter.log(`XML успешно распарсен`);
            } catch (error) {
                interpreter.log(`Ошибка парсинга XML: ${error.message}`);
                scope.set(varName, {});
            }
        });
        
        // === ОБРАБОТКА ТЕКСТА ===
        
        // Извлечение email адресов
        interpreter.registerCommand('extract_emails', async (args, scope) => {
            const text = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
            const emails = text.match(emailRegex) || [];
            
            scope.set(varName, emails);
            interpreter.log(`Найдено ${emails.length} email адресов`);
        });
        
        // Извлечение URL
        interpreter.registerCommand('extract_urls', async (args, scope) => {
            const text = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            const urlRegex = /https?:\/\/[^\s]+/g;
            const urls = text.match(urlRegex) || [];
            
            scope.set(varName, urls);
            interpreter.log(`Найдено ${urls.length} URL`);
        });
        
        // Извлечение телефонов
        interpreter.registerCommand('extract_phones', async (args, scope) => {
            const text = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            const phoneRegex = /(\+7|8)[- (]?\d{3}[- )]?\d{3}[- ]?\d{2}[- ]?\d{2}/g;
            const phones = text.match(phoneRegex) || [];
            
            scope.set(varName, phones);
            interpreter.log(`Найдено ${phones.length} телефонных номеров`);
        });
        
        // Очистка текста от HTML тегов
        interpreter.registerCommand('clean_html', async (args, scope) => {
            const html = await interpreter.resolveValue(args[0], scope);
            const varName = args[1];
            
            const cleanText = html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
            scope.set(varName, cleanText);
            interpreter.log(`HTML теги удалены из текста`);
        });
        
        // === ФИЛЬТРАЦИЯ И СОРТИРОВКА ===
        
        // Фильтрация данных
        interpreter.registerCommand('filter_data', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const value = await interpreter.resolveValue(args[2], scope);
            const varName = args[3];
            
            const filtered = data.filter(item => item[field] === value);
            scope.set(varName, filtered);
            interpreter.log(`Данные отфильтрованы: ${filtered.length} записей`);
        });
        
        // Сортировка данных
        interpreter.registerCommand('sort_data', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const direction = await interpreter.resolveValue(args[2] || 'asc', scope);
            const varName = args[3];
            
            const sorted = [...data].sort((a, b) => {
                const aVal = a[field];
                const bVal = b[field];
                
                if (direction === 'desc') {
                    return bVal > aVal ? 1 : -1;
                } else {
                    return aVal > bVal ? 1 : -1;
                }
            });
            
            scope.set(varName, sorted);
            interpreter.log(`Данные отсортированы по полю ${field}`);
        });
        
        // Группировка данных
        interpreter.registerCommand('group_data', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const varName = args[2];
            
            const grouped = {};
            for (const item of data) {
                const key = item[field];
                if (!grouped[key]) {
                    grouped[key] = [];
                }
                grouped[key].push(item);
            }
            
            scope.set(varName, grouped);
            interpreter.log(`Данные сгруппированы по полю ${field}`);
        });
        
        // === СТАТИСТИКА ===
        
        // Подсчет уникальных значений
        interpreter.registerCommand('count_unique', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const varName = args[2];
            
            const unique = new Set();
            for (const item of data) {
                unique.add(item[field]);
            }
            
            scope.set(varName, Array.from(unique));
            interpreter.log(`Найдено ${unique.size} уникальных значений`);
        });
        
        // Вычисление среднего значения
        interpreter.registerCommand('calculate_average', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const varName = args[2];
            
            const numbers = data.map(item => parseFloat(item[field])).filter(n => !isNaN(n));
            const average = numbers.length > 0 ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
            
            scope.set(varName, average);
            interpreter.log(`Среднее значение: ${average}`);
        });
        
        // Нахождение минимального и максимального значений
        interpreter.registerCommand('find_min_max', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const field = await interpreter.resolveValue(args[1], scope);
            const varName = args[2];
            
            const numbers = data.map(item => parseFloat(item[field])).filter(n => !isNaN(n));
            const min = numbers.length > 0 ? Math.min(...numbers) : 0;
            const max = numbers.length > 0 ? Math.max(...numbers) : 0;
            
            scope.set(varName, { min, max });
            interpreter.log(`Минимум: ${min}, Максимум: ${max}`);
        });
        
        // === ЭКСПОРТ ===
        
        // Экспорт в HTML таблицу
        interpreter.registerCommand('export_to_html', async (args, scope) => {
            const data = await interpreter.resolveValue(args[0], scope);
            const filePath = await interpreter.resolveValue(args[1], scope);
            
            try {
                if (data.length === 0) {
                    interpreter.log('Нет данных для экспорта');
                    return;
                }
                
                const headers = Object.keys(data[0]);
                let html = '<!DOCTYPE html><html><head><title>Данные</title></head><body>';
                html += '<table border="1"><thead><tr>';
                
                for (const header of headers) {
                    html += `<th>${header}</th>`;
                }
                html += '</tr></thead><tbody>';
                
                for (const row of data) {
                    html += '<tr>';
                    for (const header of headers) {
                        html += `<td>${row[header] || ''}</td>`;
                    }
                    html += '</tr>';
                }
                
                html += '</tbody></table></body></html>';
                
                fs.writeFileSync(filePath, html);
                interpreter.log(`Данные экспортированы в HTML: ${filePath}`);
            } catch (error) {
                interpreter.log(`Ошибка экспорта в HTML: ${error.message}`);
            }
        });
        
        interpreter.log('[Data Parsing] Библиотека загружена! Доступные команды:');
        interpreter.log('[Data Parsing] CSV: read_csv, write_csv');
        interpreter.log('[Data Parsing] JSON: parse_json, to_json');
        interpreter.log('[Data Parsing] XML: parse_xml');
        interpreter.log('[Data Parsing] Текст: extract_emails, extract_urls, extract_phones, clean_html');
        interpreter.log('[Data Parsing] Фильтрация: filter_data, sort_data, group_data');
        interpreter.log('[Data Parsing] Статистика: count_unique, calculate_average, find_min_max');
        interpreter.log('[Data Parsing] Экспорт: export_to_html');
    }
}; 