import React from "react";
import { useContent } from "../contexts/ContentContext";
import { getBusinessProfile } from "../utils/business";
import { Link } from "react-router-dom";
export default function Privacy() {
  const { globalContent } = useContent();
  const profile = getBusinessProfile(globalContent);
  return (
    <article className="max-w-3xl mx-auto px-5 py-14 sm:py-20 prose prose-stone prose-a:text-[#5e7056]">
      <h1>Confidentialité et données personnelles</h1>
      <p>Dernière mise à jour : 16 décembre 2026.</p>
      <h2>Qui est responsable de vos données ?</h2>
      <p>
        {profile.name}, {profile.displayAddress}. Pour toute question ou pour
        exercer vos droits :{" "}
        <a href="mailto:alais.tavernier@gmail.com">alais.tavernier@gmail.com</a>
        .
      </p>
      <h2>Consulter ce site</h2>
      <p>
        Le site ne charge ni traceur publicitaire ni mesure d’audience. Les
        données techniques nécessaires à l’hébergement et à la sécurité, telles
        que l’adresse IP et les informations de requête, peuvent être traitées
        par l’hébergeur netcup GmbH (Daimlerstraße 25, 76185 Karlsruhe,
        Allemagne), sur un serveur situé en Allemagne. Aucun compte visiteur
        n’est nécessaire.
      </p>
      <h2>Prendre contact ou rendez-vous</h2>
      <p>
        Vous pouvez joindre Alaïs par téléphone ou prendre rendez-vous sur
        Resalib. Ce site ne propose pas de formulaire de contact. Si vous
        écrivez par email, vos coordonnées et le contenu du message servent à
        répondre à votre demande, dans le cadre des échanges préalables à une
        prestation ou de la relation client. Évitez d’envoyer des informations
        médicales détaillées par email.
      </p>
      <p>
        Resalib est un service externe disposant de sa propre politique de
        confidentialité. Les liens vers Instagram et Google Maps ouvrent
        également des services externes : ces sites ne sont pas intégrés à la
        page et ne sont contactés que si vous suivez leurs liens.
      </p>
      <h2>Stockage et sécurité</h2>
      <p>
        Le site ne dépose aucun cookie et n’enregistre rien dans votre
        navigateur pour vous suivre.
      </p>
      <p>
        Les échanges de contact sont conservés le temps nécessaire à leur
        traitement et au suivi de la relation, sous réserve des obligations
        légales de conservation applicables. Les données techniques
        d’hébergement sont gérées selon les conditions et durées de conservation
        du prestataire. Vous pouvez demander des précisions à Alaïs avant de
        communiquer vos informations.
      </p>
      <h2>Vos droits</h2>
      <p>
        Selon votre situation, vous pouvez demander l’accès, la rectification,
        l’effacement ou la limitation de vos données, vous opposer à leur
        traitement et demander leur portabilité lorsque ce droit s’applique.
        Adressez votre demande à l’email indiqué ci-dessus. Vous pouvez
        également introduire une réclamation auprès de la{" "}
        <a
          href="https://www.cnil.fr/fr/plaintes"
          target="_blank"
          rel="noopener noreferrer"
        >
          CNIL
        </a>
        .
      </p>
      <p>
        <Link to="/mentions-legales">Consulter les mentions légales</Link>
      </p>
    </article>
  );
}
