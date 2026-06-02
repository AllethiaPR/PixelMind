import { VisualStyle, PromptTemplate } from './types';

export const VISUAL_STYLES: VisualStyle[] = [
  {
    id: 'photorealistic',
    name: 'Photorealistic',
    tag: 'photorealistic, highly detailed, real camera, 8k',
    icon: '📷',
    description: 'Realistic photography with premium lighting and composition.'
  },
  {
    id: 'digital_art',
    name: 'Digital Art',
    tag: 'digital art, trending on artstation, masterpiece, vibrant',
    icon: '🎨',
    description: 'Stylized modern digital art with rich color scales.'
  },
  {
    id: 'oil_painting',
    name: 'Oil Painting',
    tag: 'canvas oil painting, thick paint strokes, classical art structure',
    icon: '🖼️',
    description: 'Canvas textures with classical painting strokes.'
  },
  {
    id: 'anime',
    name: 'Anime',
    tag: 'anime key visual, makoto shinkai aesthetic, gorgeous details',
    icon: '🌸',
    description: 'Cel-shaded Japanese animation style with vibrant atmospheres.'
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    tag: 'cyberpunk cityscape, neon lights, rainy reflection, dark metallic',
    icon: '🌃',
    description: 'Futuristic urban landscapes with neon light highlights.'
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    tag: 'watercolor painting, splash textures, elegant ink outlines',
    icon: '💧',
    description: 'Soft pastel watercolor pigments on paper texture.'
  },
  {
    id: 'synthwave',
    name: 'Synthwave',
    tag: 'synthwave style, neon purple background, wireframe sun, 1980s retro',
    icon: '🌆',
    description: '1980s retrofuturistic wireframes and neon pink sundowns.'
  },
  {
    id: 'isometric_3d',
    name: 'Isometric 3D',
    tag: 'isometric 3d render, clay style, cute low-poly, blender model',
    icon: '🎲',
    description: 'Cutesy low-poly 3D models with physical-clay shader textures.'
  },
  {
    id: 'comic_book',
    name: 'Comic Book',
    tag: 'stan lee style comic book art, retro pulp pop art, bold line strokes',
    icon: '🦸',
    description: 'Retro pulp comic inks with bold shadows and dynamic actions.'
  },
  {
    id: 'pencil_sketch',
    name: 'Pencil Sketch',
    tag: 'pencil sketch on parchment paper, realistic hand-drawn, highly textured',
    icon: '✏️',
    description: 'Detailed graphite shades on textured charcoal papers.'
  }
];

export const PROMPTS_LIBRARY: PromptTemplate[] = [
  {
    id: 'p1',
    category: 'Sci-Fi',
    title: 'Future Neon Metropolis Shrouded in Mist',
    promptText: 'A towering cyberpunk skyline with colossal holographic advertisements, personal flying vehicles gliding between skyscrapers, rain-slicked dark metallic streets reflection, photorealistic, cinematic lighting, 8k resolution',
    difficulty: 'Intermediate'
  },
  {
    id: 'p2',
    category: 'Sci-Fi',
    title: 'Cybernetic Astronaut on Distant Planet',
    promptText: 'An astronaut with glowing neon-blue circuits built into their space suit, standing at the edge of a deep red crystalline canyon under a massive twin moons sky, digital art, dramatic low-angle lighting',
    difficulty: 'Advanced'
  },
  {
    id: 'p3',
    category: 'Nature',
    title: 'Glowing Bioluminescent Rainforest Oasis',
    promptText: 'A magical fantasy forest at night, bioluminescent glowing plants, neon blue mushrooms, tiny waterfalls feeding a luminous glowing stream, fireflies, award-winning landscape photograph, long exposure shot',
    difficulty: 'Intermediate'
  },
  {
    id: 'p4',
    category: 'Characters',
    title: 'Ancient Sorcerer with Spell Matrix',
    promptText: 'Close up portrait of an elegant ancient mage, long silver beard, glowing runes floating in front of his hands, casting a blue energy vortex, oil painting style, hyper-detailed skin pores, mystical atmosphere',
    difficulty: 'Advanced'
  },
  {
    id: 'p5',
    category: 'Architectural',
    title: 'Forgotten Temples Flooded by Vegetation',
    promptText: 'Intricate marble temple columns overgrown with exotic vines and giant ferns, rich shafts of light breaking through the ancient dome ceiling, dramatic light particles, ancient mystery, high dynamic range',
    difficulty: 'Beginner'
  },
  {
    id: 'p6',
    category: 'Abstract',
    title: 'Whirling Cosmic Nebula and Shattered Glass',
    promptText: 'A geometric explosion of liquid gold veins, deep violet space nebula, shattered mirrors reflecting stars, beautiful abstract chaos, macro photo, studio lighting, hyper-realistic, high contrast',
    difficulty: 'Intermediate'
  }
];

export const MOCK_SAMPLES = [
  {
    id: 'sample_1',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600',
    prompt: 'Vibrant geometric color flows forming a majestic landscape, abstract digital painting, 4K quality',
    style: 'Digital Art',
    ratio: '16:9'
  },
  {
    id: 'sample_2',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=600',
    prompt: 'Ethereal floral arrangement with splashes of watercolors, soft pastel theme, studio lighting',
    style: 'Watercolor',
    ratio: '1:1'
  },
  {
    id: 'sample_3',
    url: 'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=600',
    prompt: 'An astronaut standing in front of a futuristic base camp under orange martian skies, photorealistic',
    style: 'Photorealistic',
    ratio: '4:3'
  },
  {
    id: 'sample_4',
    url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=600',
    prompt: 'Shattered neon-magenta crystal shapes forming a glowing wolf crest, cyberpunk theme',
    style: 'Cyberpunk',
    ratio: '1:1'
  }
];
