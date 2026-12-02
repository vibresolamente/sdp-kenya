import kenyaLocationsRaw from './kenyaLocations.json';

export type KenyaLocationTree = Record<string, Record<string, string[]>>;

export const KENYA_LOCATIONS: KenyaLocationTree = kenyaLocationsRaw as KenyaLocationTree;

export const KENYA_COUNTIES: string[] = Object.keys(KENYA_LOCATIONS).sort((a, b) =>
  a.localeCompare(b)
);

export function getConstituenciesByCounty(county: string): string[] {
  if (!county || !KENYA_LOCATIONS[county]) return [];
  return Object.keys(KENYA_LOCATIONS[county]).sort((a, b) => a.localeCompare(b));
}

export function getWardsByConstituency(county: string, constituency: string): string[] {
  if (!county || !constituency || !KENYA_LOCATIONS[county]?.[constituency]) return [];
  return [...KENYA_LOCATIONS[county][constituency]].sort((a, b) => a.localeCompare(b));
}

export const ETHNICITIES: string[] = [
  'Kikuyu',
  'Luhya',
  'Kalenjin',
  'Luo',
  'Kamba',
  'Somali',
  'Kisii (Abagusii)',
  'Meru',
  'Mijikenda',
  'Maasai',
  'Turkana',
  'Embu',
  'Taita',
  'Teso',
  'Kuria',
  'Samburu',
  'Tharaka',
  'Mbeere',
  'Borana',
  'Gabra',
  'Orma',
  'Pokomo',
  'Rendille',
  'Burji',
  'Ilchamus (Njemps)',
  'Swahili / Shirazi',
  'Suba',
  'Taveta',
  'Ogiek',
  'Sengwer',
  'El Molo',
  'Yaaku',
  'Kenyan Asian',
  'Kenyan Arab',
  'Kenyan European',
  'Other Kenyan Minority / Marginalized Community',
];

export const RELIGIONS: string[] = [
  'Christianity (Protestant)',
  'Christianity (Catholic)',
  'Christianity (Other Denominations)',
  'Islam',
  'Hinduism',
  'African Traditional Religion',
  'Sikhism',
  'Buddhism',
  'Judaism',
  'Other Faith',
  'Non-Religious / None',
];

export const SPECIAL_INTEREST_GROUPS: { value: string; label: string }[] = [
  { value: 'None', label: 'None / General Member' },
  { value: 'Youth', label: 'Youth (18–35 Years)' },
  { value: 'Women', label: 'Women League' },
  { value: 'PWDs', label: 'Persons with Disabilities (PWDs)' },
  { value: 'Minorities & Marginalized', label: 'Minorities & Marginalized Groups' },
  { value: 'Older Persons', label: 'Older Persons / Seniors (60+ Years)' },
  { value: 'Diaspora', label: 'Kenyan Diaspora Caucus' },
];

export const DIASPORA_COUNTRIES: string[] = [
  'United Kingdom',
  'United States',
  'Canada',
  'Germany',
  'Australia',
  'United Arab Emirates',
  'Saudi Arabia',
  'Qatar',
  'South Africa',
  'Uganda',
  'Tanzania',
  'Rwanda',
  'Sweden',
  'Norway',
  'Netherlands',
  'France',
  'China',
  'India',
  'Other Country',
];

export function calculateAge(dobString: string): number | null {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function getMaxDobForAdult(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().split('T')[0];
}

export interface RegistrationValidationInput {
  category?: string;
  surname?: string;
  other_names?: string;
  id_number?: string;
  dob?: string;
  sex?: string;
  ethnicity?: string;
  religion?: string;
  disability_status?: string;
  ncpwd_number?: string;
  sig?: string;
  is_diaspora?: boolean | string;
  diaspora_country?: string;
  diaspora_city?: string;
  county?: string;
  constituency?: string;
  ward?: string;
  phone?: string;
  email?: string;
  password?: string;
  consent_agreed?: boolean | string;
}

export function validateRegistrationPayload(
  input: RegistrationValidationInput,
  options?: { requirePassword?: boolean }
): { valid: boolean; error?: string; normalized?: Record<string, any> } {
  const requirePassword = options?.requirePassword ?? true;

  const surname = (input.surname || '').trim();
  const otherNames = (input.other_names || '').trim();
  if (!surname || surname.length < 2) {
    return { valid: false, error: 'Surname is required (minimum 2 characters).' };
  }
  if (!otherNames || otherNames.length < 2) {
    return { valid: false, error: 'Other Names are required (minimum 2 characters).' };
  }

  const idNumber = (input.id_number || '').trim();
  if (!/^\d{6,10}$/.test(idNumber)) {
    return {
      valid: false,
      error: 'National ID Number must contain digits only (6 to 10 digits, no letters or symbols).',
    };
  }

  const dob = (input.dob || '').trim();
  const age = calculateAge(dob);
  if (age === null) {
    return { valid: false, error: 'A valid Date of Birth is required.' };
  }
  if (age < 18) {
    return {
      valid: false,
      error: `Applicants must be at least 18 years old to register as a political party member (calculated age: ${age}).`,
    };
  }
  if (age > 120) {
    return { valid: false, error: 'Please enter a valid Date of Birth.' };
  }

  const sex = (input.sex || '').trim();
  if (sex !== 'Male' && sex !== 'Female') {
    return { valid: false, error: 'Sex is required and must be either Male or Female.' };
  }

  const ethnicity = (input.ethnicity || '').trim();
  if (!ethnicity) {
    return { valid: false, error: 'Ethnicity / Community selection is mandatory.' };
  }

  const religion = (input.religion || '').trim();
  if (!religion) {
    return { valid: false, error: 'Religion selection is mandatory.' };
  }

  const disabilityStatus = (input.disability_status || '').trim();
  if (disabilityStatus !== 'Yes' && disabilityStatus !== 'No') {
    return { valid: false, error: 'Please select Yes or No for Disability Status.' };
  }

  const ncpwdNumber = (input.ncpwd_number || '').trim().toUpperCase();
  if (disabilityStatus === 'Yes') {
    if (!ncpwdNumber || !/^[A-Z0-9/-]{5,24}$/.test(ncpwdNumber)) {
      return {
        valid: false,
        error: 'A valid NCPWD Registration Number is required when Disability Status is Yes (e.g. NCPWD/P/123456).',
      };
    }
  }

  const sig = (input.sig || 'None').trim() || 'None';
  if (sex === 'Male' && sig === 'Women') {
    return {
      valid: false,
      error: 'Validation mismatch: A member whose Sex is Male cannot register under the Women Special Interest Group.',
    };
  }
  if (sig === 'PWDs' && disabilityStatus !== 'Yes') {
    return {
      valid: false,
      error: 'Persons with Disabilities (PWDs) Special Interest Group requires Disability Status "Yes" and an NCPWD number.',
    };
  }
  if (sig === 'Youth' && age > 35) {
    return {
      valid: false,
      error: 'The Youth Special Interest Group is designated for members aged 18–35 years.',
    };
  }

  const isDiaspora =
    input.is_diaspora === true ||
    input.is_diaspora === 'true' ||
    input.is_diaspora === 'on' ||
    input.is_diaspora === 'Diaspora';

  const phone = (input.phone || '').trim().replace(/[\s()-]/g, '');
  if (isDiaspora) {
    if (!/^\+?\d{8,15}$/.test(phone)) {
      return {
        valid: false,
        error: 'Please enter a valid international phone number (8–15 digits, e.g. +447911123456).',
      };
    }
  } else {
    if (!/^(\+?254|0)[17]\d{8}$/.test(phone)) {
      return {
        valid: false,
        error: 'Phone number must be a valid Kenyan mobile number (e.g. 0712345678, 0112345678, or +254712345678).',
      };
    }
  }

  const email = (input.email || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      error: 'A valid Email Address is required for OTP security verification and member correspondence.',
    };
  }

  let county = (input.county || '').trim();
  let constituency = (input.constituency || '').trim();
  let ward = (input.ward || '').trim();
  const diasporaCountry = (input.diaspora_country || '').trim();
  const diasporaCity = (input.diaspora_city || '').trim();

  if (isDiaspora) {
    if (!diasporaCountry) {
      return { valid: false, error: 'Please select your Country of Residence for Diaspora membership.' };
    }
    if (!diasporaCity || diasporaCity.length < 2) {
      return { valid: false, error: 'Please enter your City / Region of Residence abroad.' };
    }
    county = county || 'Diaspora';
    constituency = diasporaCountry;
    ward = diasporaCity;
  } else {
    if (!county || !KENYA_LOCATIONS[county]) {
      return { valid: false, error: 'Please select a valid Kenyan County from the dropdown.' };
    }
    if (!constituency || !KENYA_LOCATIONS[county][constituency]) {
      return {
        valid: false,
        error: `Please select a valid Constituency belonging to ${county} County.`,
      };
    }
    if (!ward || !KENYA_LOCATIONS[county][constituency].includes(ward)) {
      return {
        valid: false,
        error: `Please select a valid Electoral Ward belonging to ${constituency} Constituency.`,
      };
    }
  }

  if (requirePassword) {
    const password = input.password || '';
    if (password.length < 6) {
      return { valid: false, error: 'Password must be at least 6 characters long.' };
    }
  }

  const consentAgreed =
    input.consent_agreed === true ||
    input.consent_agreed === 'true' ||
    input.consent_agreed === 'on';
  if (!consentAgreed) {
    return {
      valid: false,
      error: 'You must accept the statutory declaration and data processing consent to register.',
    };
  }

  return {
    valid: true,
    normalized: {
      category: (input.category || 'Ordinary Membership').trim(),
      surname: surname.toUpperCase(),
      other_names: otherNames.toUpperCase(),
      name: `${surname.toUpperCase()} ${otherNames.toUpperCase()}`,
      id_number: idNumber,
      dob,
      sex,
      ethnicity,
      religion,
      disability_status: disabilityStatus === 'Yes' ? `Yes (NCPWD: ${ncpwdNumber})` : 'No',
      ncpwd_number: disabilityStatus === 'Yes' ? ncpwdNumber : '',
      sig: isDiaspora && sig === 'None' ? 'Diaspora' : sig,
      is_diaspora: isDiaspora,
      diaspora_country: isDiaspora ? diasporaCountry : '',
      diaspora_city: isDiaspora ? diasporaCity : '',
      county,
      constituency,
      ward,
      phone,
      email: email.toLowerCase(),
      physical_address: isDiaspora ? `Diaspora: ${diasporaCity}, ${diasporaCountry}` : '',
    },
  };
}
