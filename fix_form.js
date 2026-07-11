const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const regex = /<!-- WhatsApp Number -->\s*<\/button>\s*<p class="text-center text-label-sm text-outline mt-4">[\s\S]*?<\/form>/;

const replacement = `<!-- WhatsApp Number -->
                        <div class="flex flex-col gap-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_whatsapp">WhatsApp Number</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">chat</span>
                                <input class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md" id="reg_whatsapp" placeholder="+234 (555) 000-0000" type="tel">
                            </div>
                        </div>
                        
                        <!-- Age (NEW FIELD) -->
                        <div class="flex flex-col gap-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_age">Age</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">calendar_month</span>
                                <input class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md" id="reg_age" placeholder="e.g. 30" required type="number" min="18" max="100">
                            </div>
                        </div>

                        <!-- Company / Work Type Dropdown -->
                        <div class="flex flex-col gap-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_skill">Company / Work Type</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">work</span>
                                <select class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-white font-body-md appearance-none" id="reg_skill" required onchange="handleCustomSelect('reg_skill', 'reg_skill_custom')">
                                    <option disabled selected value="">Select your trade / company</option>
                                    <option value="construction">Construction Specialist</option>
                                    <option value="driver">Professional Driver</option>
                                    <option value="electrician">Electrician</option>
                                    <option value="plumber">Plumber</option>
                                    <option value="carpenter">Carpenter</option>
                                    <option value="helper">Helper Services</option>
                                    <option value="other">Other (Type manually)</option>
                                </select>
                            </div>
                            <input class="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md hidden mt-2" id="reg_skill_custom" placeholder="Type your company / work type..." type="text">
                        </div>

                        <!-- Experience Dropdown -->
                        <div class="flex flex-col gap-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_experience">Years of Experience</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">history_edu</span>
                                <select class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-white font-body-md appearance-none" id="reg_experience" required onchange="handleCustomSelect('reg_experience', 'reg_experience_custom')">
                                    <option disabled selected value="">Select experience level</option>
                                    <option value="0-2">0-2 Years</option>
                                    <option value="3-5">3-5 Years</option>
                                    <option value="5-8">5-8 Years</option>
                                    <option value="8+">8+ Years</option>
                                    <option value="other">Other (Type manually)</option>
                                </select>
                            </div>
                            <input class="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md hidden mt-2" id="reg_experience_custom" placeholder="Type years of experience..." type="text">
                        </div>

                        <!-- Location / Address -->
                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_location">Address / Primary Location</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">location_on</span>
                                <input class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md" id="reg_location" placeholder="City, State, Zip Code" required type="text">
                            </div>
                        </div>

                        <!-- Expected Budget -->
                        <div class="flex flex-col gap-2 md:col-span-2">
                            <label class="font-label-md text-on-surface-variant" for="reg_salary">Expected Daily Budget / Salary (INR)</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">payments</span>
                                <input class="w-full pl-10 pr-4 py-3 rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all bg-transparent font-body-md" id="reg_salary" placeholder="e.g. 150" required type="number">
                            </div>
                        </div>

                        <!-- Photo Upload Areas -->
                        <div class="flex flex-col gap-4 md:col-span-2">
                            <div class="flex flex-col gap-2">
                                <label id="main-photo-label" class="font-label-md text-on-surface-variant">Upload Profile Photo</label>
                                <div class="custom-upload border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer group hover:bg-[#fffbf7] hover:border-secondary" onclick="document.getElementById('reg-photo-upload').click()">
                                    <input accept="image/*" class="hidden" id="reg-photo-upload" type="file" onchange="handlePhotoUploadChange(this, 'photo-upload-label')">
                                    <div class="bg-surface-container-high p-4 rounded-full mb-3 group-hover:bg-secondary-fixed/30 transition-colors">
                                        <span class="material-symbols-outlined text-primary text-3xl">image</span>
                                    </div>
                                    <p id="photo-upload-label" class="font-label-md text-primary font-semibold">Click to upload or drag and drop</p>
                                    <p class="text-label-sm text-outline">PNG, JPG or JPEG (Max 5MB)</p>
                                </div>
                            </div>
                            
                            <!-- Business/Site Photo Area (Hidden by default) -->
                            <div id="business-photo-container" class="flex flex-col gap-2 hidden">
                                <label class="font-label-md text-on-surface-variant">Upload Business/Site Photo</label>
                                <div class="custom-upload border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer group hover:bg-[#fffbf7] hover:border-secondary" onclick="document.getElementById('biz-photo-upload').click()">
                                    <input accept="image/*" class="hidden" id="biz-photo-upload" type="file" onchange="handlePhotoUploadChange(this, 'biz-photo-upload-label')">
                                    <div class="bg-surface-container-high p-4 rounded-full mb-3 group-hover:bg-secondary-fixed/30 transition-colors">
                                        <span class="material-symbols-outlined text-primary text-3xl">store</span>
                                    </div>
                                    <p id="biz-photo-upload-label" class="font-label-md text-primary font-semibold">Click to upload or drag and drop</p>
                                    <p class="text-label-sm text-outline">PNG, JPG or JPEG (Max 5MB)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="pt-stack-md">
                        <button class="w-full bg-secondary-container text-white font-headline-md py-4 rounded-xl shadow-lg hover:shadow-xl hover:bg-secondary active:scale-[0.98] transition-all flex items-center justify-center gap-3" type="submit">
                            Register Now
                            <span class="material-symbols-outlined">arrow_forward</span>
                        </button>
                        <p class="text-center text-label-sm text-outline mt-4">
                            By clicking "Register Now", you agree to our <a class="text-secondary hover:underline" href="#">Terms of Service</a> and <a class="text-secondary hover:underline" href="#">Privacy Policy</a>.
                        </p>
                    </div>
                </form>`;

if (regex.test(html)) {
    html = html.replace(regex, replacement);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("Successfully rebuilt the form.");
} else {
    console.log("Failed to match the regex.");
}
