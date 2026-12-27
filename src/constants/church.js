export const church = {
  name: 'Kanisa la Waadventista wa Sabato GOLANI',
  shortName: 'Golani SDA Church',
  location: 'Golani, near Mama Eliza Shopping Centre, Ubungo, Dar es Salaam',
  street: 'Mtaa wa Chuo Kikuu',
  postal: 'S.L.P. 35675, Ubungo, Dar es Salaam',
  email: 'golaniadventistchurch@gmail.com',
  phone: '+255 755 794664',
  // For an exact pin, replace with "latitude,longitude" copied from a map app.
  mapQuery: 'Mama Eliza Shopping Centre, Golani, Ubungo, Dar es Salaam',
  socialHandle: '@Golaniadventistchurch',
  logo: '/src/assets/logos/logo.png',
  description:
    'A Seventh-day Adventist church community growing in Christ, serving with purpose, and sharing hope.',
}

/*
 * These are content defaults only. Once Django supplies church settings,
 * the API response should become the source of truth.
 */
export const churchLinks = {
  facebook: '',
  instagram: '',
  youtube: '',
  email: church.email,
  phone: church.phone,
  map: '',
}
