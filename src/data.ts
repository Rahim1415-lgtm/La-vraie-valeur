export interface QuoteData {
  text: string;
  author: string;
  segments?: string[];
  pillars: {
    id: string;
    title: string;
    description: string;
    quote: string;
  }[];
}

export const dataFr: QuoteData = {
  text: "Ne gaspille pas ton énergie à convaincre le monde de ta valeur. Les personnes qui te sous-estiment trouveront toujours une raison de le faire, tandis que celles qui te respectent reconnaîtront tes efforts sans que tu aies besoin de te justifier. La vraie valeur ne se proclame pas, elle se construit dans le silence, la discipline et la persévérance.",
  author: "Sagesse & Discipline",
  pillars: [
    {
      id: "silence",
      title: "Le Silence",
      description: "La vraie valeur n'a pas besoin de faire de bruit pour exister. En se détachant du besoin de validation, on préserve son énergie.",
      quote: "« Le bruit fait peu de bien, le bien fait peu de bruit. »"
    },
    {
      id: "discipline",
      title: "La Discipline",
      description: "Agir avec constance, loin des regards et sans chercher l'approbation immédiate. C'est l'engagement quotidien envers soi-même.",
      quote: "« La discipline est le pont entre les objectifs et la réussite. »"
    },
    {
      id: "perseverance",
      title: "La Persévérance",
      description: "Continuer à bâtir même lorsque le chemin est ingrat ou solitaire. Les fruits les plus durables prennent du temps à mûrir.",
      quote: "« Les grandes œuvres s'accomplissent non par la force, mais par la persévérance. »"
    }
  ]
};

export const dataEn: QuoteData = {
  text: "Do not waste your energy trying to convince the world of your value. People who underestimate you will always find a reason to do so, while those who respect you will recognize your efforts without you needing to justify yourself. True value is not proclaimed; it is built in silence, discipline, and perseverance.",
  author: "Wisdom & Discipline",
  pillars: [
    {
      id: "silence",
      title: "Silence",
      description: "True value does not need to make noise to exist. By detaching from the need for external validation, you protect your inner energy.",
      quote: "« Noise makes no good, and good makes no noise. »"
    },
    {
      id: "discipline",
      title: "Discipline",
      description: "To act consistently, away from the spotlight and without seeking immediate approval. It is a daily commitment to oneself.",
      quote: "« Discipline is the bridge between goals and accomplishment. »"
    },
    {
      id: "perseverance",
      title: "Perseverance",
      description: "To keep building even when the path is thankless or solitary. The most enduring fruits take time to ripen.",
      quote: "« Great works are performed not by strength, but by perseverance. »"
    }
  ]
};
