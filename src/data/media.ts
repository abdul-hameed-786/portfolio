import leafnoteImg from '../assets/images/leafnote-rag.webp';
import mindhackImg from '../assets/images/mindhack-gameplay.webp';
import netsageImg from '../assets/images/netsage-topology.webp';
import citycleanImg from '../assets/images/cityclean-map.webp';

export interface ProjectMedia {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const PROJECT_MEDIA: Record<string, ProjectMedia> = {
  leafnote: {
    src: leafnoteImg,
    alt: 'Layered translucent glass document planes intersected by optical cyan retrieval threads converging into a glass condenser lens',
    width: 1376,
    height: 768,
  },
  'mind-hack': {
    src: mindhackImg,
    alt: 'Isometric 3D optical circuit puzzle chamber with beveled glass prisms and cyan, indigo, and amber light beams',
    width: 1376,
    height: 768,
  },
  'netsage-ai': {
    src: netsageImg,
    alt: 'Isometric modular network topology matrix with dark aluminum router nodes and optical cyan fiber links',
    width: 1376,
    height: 768,
  },
  cityclean: {
    src: citycleanImg,
    alt: 'Minimalist dark-mode isometric relief map of a coastal city grid with cyan and amber civic pin beacons',
    width: 1376,
    height: 768,
  },
};
