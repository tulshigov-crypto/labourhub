import os

filepath = 'index.html'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace(
    'class="bg-white shadow-sm z-50"', 
    'class="bg-white dark:bg-[#000f22] border-b border-outline-variant/30 dark:border-[#3b5068] shadow-sm z-50 transition-colors duration-300"'
)
content = content.replace(
    'class="w-full sticky top-0 bg-white shadow-sm z-50"', 
    'class="w-full sticky top-0 bg-white dark:bg-[#000f22] border-b border-outline-variant/30 dark:border-[#3b5068] shadow-sm z-50 transition-colors duration-300"'
)
content = content.replace(
    'fill="#000f22" letter-spacing', 
    'class="fill-[#000f22] dark:fill-white" letter-spacing'
)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)
