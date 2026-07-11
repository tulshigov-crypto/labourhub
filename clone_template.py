with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = next(i for i, l in enumerate(lines) if 'id="template-register"' in l)
end_idx = next(i for i, l in enumerate(lines[start_idx:]) if '</template>' in l) + start_idx

reg_template = ''.join(lines[start_idx:end_idx+1])

edit_template = reg_template.replace('id="template-register"', 'id="template-edit-profile"')
edit_template = edit_template.replace('Register Your Skills and Find Opportunities', 'Edit Your Profile')
edit_template = edit_template.replace('Join over 50,000+ skilled workers across the country and get hired by top businesses today.', 'Update your details below to keep your profile current.')
edit_template = edit_template.replace('worker-registration-form', 'worker-edit-form')
edit_template = edit_template.replace('handleRegistrationSubmit(event)', 'handleEditProfileSubmit(event)')
edit_template = edit_template.replace('id="reg_', 'id="edit_')
edit_template = edit_template.replace('for="reg_', 'for="edit_')
edit_template = edit_template.replace('id="reg-', 'id="edit-')
edit_template = edit_template.replace('Register Now', 'Save Changes')

body_end_idx = next(i for i, l in enumerate(lines) if '</body>' in l)
lines.insert(body_end_idx, '    <!-- VIEW TEMPLATE: EDIT PROFILE -->\n' + edit_template + '\n')

with open('index.html', 'w', encoding='utf-8') as f:
    f.writelines(lines)
