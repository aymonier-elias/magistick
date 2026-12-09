import 'server-only';
import { wc } from '../woocommerce';

export function creerClient({ email, motDePasse, prenom, nom, identifiant }) {
  const client = {
    email,
    first_name: prenom,
    last_name: nom,
    password: motDePasse,
  };
  // Sans identifiant, WooCommerce en génère un
  if (identifiant) client.username = identifiant;

  return wc((api) => api.post('customers', client));
}

export function getClients() {
  return wc((api) => api.get('customers'));
}

export function getClientById(id) {
  return wc((api) => api.get(`customers/${id}`));
}

export function updateClient(id, {prenom, nom, email, adress_1, adress_2, city, compangy, country, emailAdress, nomAdress, prenomAdress, phone, postCode, state}) {
  // Adresse de facturation : WooCommerce attend ces noms de champs exacts
  // (un champ inconnu est ignoré sans erreur).
  const adress = {};
  if (adress_1) adress.address_1 = adress_1;
  if (adress_2) adress.address_2 = adress_2;
  if (city) adress.city = city;
  if (compangy) adress.company = compangy;
  if (country) adress.country = country;
  if (emailAdress) adress.email = emailAdress;
  if (nomAdress) adress.last_name = nomAdress;
  if (prenomAdress) adress.first_name = prenomAdress;
  if (phone) adress.phone = phone;
  if (postCode) adress.postcode = postCode;
  if (state) adress.state = state;

  let client = {};
  if (prenom) client.first_name = prenom;
  if (nom) client.last_name = nom;
  if (email) client.email = email;
  if (Object.keys(adress).length) client.billing = adress;


  return wc((api) => api.put(`customers/${id}`, client))
}