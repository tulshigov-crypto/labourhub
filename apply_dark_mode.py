import re

def process_classes(match):
    class_str = match.group(1)
    classes = class_str.split()
    
    # Map of classes to their dark mode equivalents
    replacements = {
        'bg-white': 'dark:bg-[#0a2540]',
        'bg-white/95': 'dark:bg-[#0a2540]/95',
        'bg-white/90': 'dark:bg-[#0a2540]/90',
        'bg-white/80': 'dark:bg-[#0a2540]/90',
        'bg-[#ebeef0]': 'dark:bg-[#1a365d]',
        'bg-surface-container': 'dark:bg-[#1e3a5f]',
        'bg-surface-container-low': 'dark:bg-[#0a2540]',
        'bg-surface-container-high': 'dark:bg-[#1e3a5f]',
        'bg-background': 'dark:bg-[#000f22]',
        'bg-[#fffbf7]': 'dark:bg-[#000f22]',
        'bg-blue-50': 'dark:bg-blue-900/40',
        'bg-orange-50': 'dark:bg-orange-900/40',
        'bg-green-50': 'dark:bg-green-900/40',
        'bg-purple-50': 'dark:bg-purple-900/40',
        'text-primary': 'dark:text-white',
        'text-on-surface': 'dark:text-white',
        'text-on-background': 'dark:text-white',
        'text-on-surface-variant': 'dark:text-[#c4c6ce]',
        'text-outline': 'dark:text-[#a0a3ab]',
        'text-blue-600': 'dark:text-blue-300',
        'text-orange-600': 'dark:text-orange-300',
        'text-green-600': 'dark:text-green-300',
        'text-purple-600': 'dark:text-purple-300',
        'border-outline-variant': 'dark:border-[#3b5068]',
        'border-outline-variant/30': 'dark:border-[#3b5068]',
        'border-outline-variant/50': 'dark:border-[#3b5068]',
        'border-outline-variant/20': 'dark:border-[#3b5068]',
    }
    
    new_classes = list(classes)
    for c in classes:
        if c in replacements:
            dark_class = replacements[c]
            prefix = dark_class.split(':')[1].split('-')[0] # 'bg' or 'text' or 'border'
            # Check if a dark class of same prefix already exists
            has_dark = any(dc.startswith(f"dark:{prefix}") for dc in classes)
            if not has_dark and dark_class not in new_classes:
                new_classes.append(dark_class)
                
    if 'fill-[#000f22]' in classes and not any(dc.startswith('dark:fill') for dc in classes):
        new_classes.append('dark:fill-white')
        
    return 'class="' + ' '.join(new_classes) + '"'

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    content = re.sub(r'class="([^"]+)"', process_classes, content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

process_file('index.html')
process_file('app.js')
