import { ImageSourcePropType } from 'react-native';

export type NodeType = 'word' | 'category';

export interface AACNode {
  id: string;
  word: string;
  image: ImageSourcePropType;
  type: NodeType;
  subWords?: AACNode[]; // only needed for categories
}

export const initialVocabulary: AACNode[] = [
  
  { id: 'w1', word: 'Yes', image: {uri: 'https://api.arasaac.org/api/pictograms/5584'}, type: 'word' },
  { id: 'w2', word: 'No', image: {uri: 'https://api.arasaac.org/api/pictograms/5526'}, type: 'word' },

  { id: 'c1', word: 'About Me', image: {uri: 'https://api.arasaac.org/api/pictograms/13630?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'M1', word: 'this is me', image: {uri: 'https://api.arasaac.org/api/pictograms/6632' }, type: 'word' },
      { id: 'M2', word: 'my family', image: {uri: 'https://api.arasaac.org/api/pictograms/38351' }, type: 'word' },
      { id: 'M3', word: 'my friends', image: {uri: 'https://api.arasaac.org/api/pictograms/25792' }, type: 'word' },
      { id: 'M4', word: "my classmates", image: {uri: 'https://api.arasaac.org/api/pictograms/16161' }, type: 'word' },
      { id: 'M5', word: "that's what I'm scared of", image: {uri: 'https://api.arasaac.org/api/pictograms/35535' }, type: 'word' },
      { id: 'M6', word: 'my living group', image: {uri: 'https://api.arasaac.org/api/pictograms/11605' }, type: 'word' },
      { id: 'M7', word: "my pets", image: {uri: 'https://api.arasaac.org/api/pictograms/25654' }, type: 'word' },
      { id: 'M8', word: "my work", image: {uri: 'https://api.arasaac.org/api/pictograms/6624' }, type: 'word' },
      { id: 'M9', word: 'my free time', image: {uri: 'https://api.arasaac.org/api/pictograms/11653' }, type: 'word' },
      { id: 'M10', word: 'my favorite clothes', image: {uri: 'https://api.arasaac.org/api/pictograms/7233' }, type: 'word' },
      { id: 'M11', word: 'I like', image: {uri: 'https://api.arasaac.org/api/pictograms/37826' }, type: 'word' },
      { id: 'M12', word: 'I do not like', image: {uri: 'https://api.arasaac.org/api/pictograms/37825' }, type: 'word' },
      { id: 'M13', word: "my wishes", image: {uri: 'https://api.arasaac.org/api/pictograms/38001' }, type: 'word' },
      { id: 'M14', word: "I like to eat and drink", image: {uri: 'https://api.arasaac.org/api/pictograms/39767' }, type: 'word' },
    ]
 },

 { id: 'c2', word: 'Family and Friends', image: {uri: 'https://api.arasaac.org/api/pictograms/25792?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'FM1', word: 'mummy', image: {uri: 'https://api.arasaac.org/api/pictograms/2458' }, type: 'word' },
      { id: 'FM2', word: 'dad', image: {uri: 'https://api.arasaac.org/api/pictograms/31146' }, type: 'word' },
      { id: 'FM3', word: 'child', image: {uri: 'https://api.arasaac.org/api/pictograms/7176' }, type: 'word' },
      { id: 'FM4', word: "grandpa", image: {uri: 'https://api.arasaac.org/api/pictograms/23718' }, type: 'word' },
      { id: 'FM5', word: 'neighbor', image: {uri: 'https://api.arasaac.org/api/pictograms/26529' }, type: 'word' },
      { id: 'FM6', word: 'partner', image: {uri: 'https://api.arasaac.org/api/pictograms/8256' }, type: 'word' },
      { id: 'FM7', word: "granny", image: {uri: 'https://api.arasaac.org/api/pictograms/23710' }, type: 'word' },
      { id: 'FM8', word: "friend", image: {uri: 'https://api.arasaac.org/api/pictograms/25790' }, type: 'word' },
      ]
 },

 { id: 'c3', word: 'Eat', image: {uri: 'https://api.arasaac.org/api/pictograms/4610?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'E1', word: 'hungry', image: {uri: 'https://api.arasaac.org/api/pictograms/35579' }, type: 'word' },
      { id: 'E2', word: 'thirsty', image: {uri: 'https://api.arasaac.org/api/pictograms/7273' }, type: 'word' },
      { id: 'E3', word: 'fruit', image: {uri: 'https://api.arasaac.org/api/pictograms/28339' }, type: 'word' },
      { id: 'E4', word: "salty snack", image: {uri: 'https://api.arasaac.org/api/pictograms/5399' }, type: 'word' },
      { id: 'E5', word: 'sweet tweat', image: {uri: 'https://api.arasaac.org/api/pictograms/35879' }, type: 'word' },
      { id: 'E6', word: 'water', image: {uri: 'https://api.arasaac.org/api/pictograms/2248' }, type: 'word' },
      { id: 'E7', word: "juice", image: {uri: 'https://api.arasaac.org/api/pictograms/11461' }, type: 'word' },
      { id: 'E8', word: "straw", image: {uri: 'https://api.arasaac.org/api/pictograms/6164' }, type: 'word' },
      { id: 'E9', word: 'this taste good', image: {uri: 'https://api.arasaac.org/api/pictograms/7124' }, type: 'word' },
      { id: 'E10', word: 'this taste bad', image: {uri: 'https://api.arasaac.org/api/pictograms/7179' }, type: 'word' },
      ]
 },

 { id: 'c4', word: 'Clothing', image: {uri: 'https://api.arasaac.org/api/pictograms/34739?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'CL1', word: 'pants', image: {uri: 'https://api.arasaac.org/api/pictograms/2565' }, type: 'word' },
      { id: 'CL2', word: 'shirt', image: {uri: 'https://api.arasaac.org/api/pictograms/13640' }, type: 'word' },
      { id: 'CL3', word: 'blouse', image: {uri: 'https://api.arasaac.org/api/pictograms/2280' }, type: 'word' },
      { id: 'CL4', word: "skirt", image: {uri: 'https://api.arasaac.org/api/pictograms/2391' }, type: 'word' },
      { id: 'CL5', word: "dress", image: {uri: 'https://api.arasaac.org/api/pictograms/2613' }, type: 'word' },
      { id: 'CL6', word: 'shoes', image: {uri: 'https://api.arasaac.org/api/pictograms/2775' }, type: 'word' },
      { id: 'CL7', word: 'too tight', image: {uri: 'https://api.arasaac.org/api/pictograms/4643' }, type: 'word' },
      { id: 'CL8', word: "too loose", image: {uri: 'https://api.arasaac.org/api/pictograms/4559' }, type: 'word' },
      { id: 'CL9', word: "too long", image: {uri: 'https://api.arasaac.org/api/pictograms/26162' }, type: 'word' },
      { id: 'CL10', word: 'too short', image: {uri: 'https://api.arasaac.org/api/pictograms/26002' }, type: 'word' },
      { id: 'CL11', word: 'too warm', image: {uri: 'https://api.arasaac.org/api/pictograms/26716' }, type: 'word' },
      { id: 'CL12', word: 'too cold', image: {uri: 'https://api.arasaac.org/api/pictograms/26865' }, type: 'word' },
      ]
 },
  
  { id: 'c5', word: 'Help', image: {uri: 'https://api.arasaac.org/api/pictograms/4570?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'H1', word: 'Toilet', image: {uri: 'https://api.arasaac.org/api/pictograms/2430' }, type: 'word' },
      { id: 'H2', word: 'Ill', image: {uri: 'https://api.arasaac.org/api/pictograms/38481' }, type: 'word' },
      { id: 'H3', word: 'Uncomfortable', image: {uri: 'https://api.arasaac.org/api/pictograms/7155' }, type: 'word' },
      { id: 'H4', word: "I don't know what's up", image: {uri: 'https://api.arasaac.org/api/pictograms/7180' }, type: 'word' },
      { id: 'H5', word: 'I need help', image: {uri: 'https://api.arasaac.org/api/pictograms/7171' }, type: 'word' },
      { id: 'H6', word: 'Sleep', image: {uri: 'https://api.arasaac.org/api/pictograms/6479' }, type: 'word' },
      { id: 'H7', word: "It's broken", image: {uri: 'https://api.arasaac.org/api/pictograms/32388' }, type: 'word' },
      { id: 'H8', word: "I'm hot", image: {uri: 'https://api.arasaac.org/api/pictograms/6952' }, type: 'word' },
      { id: 'H9', word: 'Something is missing', image: {uri: 'https://api.arasaac.org/api/pictograms/16159' }, type: 'word' },
      { id: 'H10', word: 'Do something else', image: {uri: 'https://api.arasaac.org/api/pictograms/17054' }, type: 'word' },
      { id: 'H11', word: 'Broken', image: {uri: 'https://api.arasaac.org/api/pictograms/4736' }, type: 'word' },
      { id: 'H12', word: 'I do not understand that', image: {uri: 'https://api.arasaac.org/api/pictograms/37827' }, type: 'word' },
      { id: 'H13', word: "Its too loud", image: {uri: 'https://api.arasaac.org/api/pictograms/7157' }, type: 'word' },
      { id: 'H14', word: "I'm cold", image: {uri: 'https://api.arasaac.org/api/pictograms/35557' }, type: 'word' },
      { id: 'H15', word: 'Can you repeat that?', image: {uri: 'https://api.arasaac.org/api/pictograms/38249' }, type: 'word' },
    ]
 },

 { id: 'c6', word: 'Important Words', image: {uri: 'https://api.arasaac.org/api/pictograms/22627?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'IW1', word: 'I', image: {uri: 'https://api.arasaac.org/api/pictograms/6632' }, type: 'word' },
      { id: 'IW2', word: 'Repeat', image: {uri: 'https://api.arasaac.org/api/pictograms/38248' }, type: 'word' },
      { id: 'IW3', word: 'What', image: {uri: 'https://api.arasaac.org/api/pictograms/22620' }, type: 'word' },
      { id: 'IW4', word: "would like", image: {uri: 'https://api.arasaac.org/api/pictograms/12264' }, type: 'word' },
      { id: 'IW5', word: 'want', image: {uri: 'https://api.arasaac.org/api/pictograms/5441' }, type: 'word' },
      { id: 'IW6', word: 'you', image: {uri: 'https://api.arasaac.org/api/pictograms/6625' }, type: 'word' },
      { id: 'IW7', word: "not", image: {uri: 'https://api.arasaac.org/api/pictograms/5526' }, type: 'word' },
      { id: 'IW8', word: "when", image: {uri: 'https://api.arasaac.org/api/pictograms/22621' }, type: 'word' },
      { id: 'IW9', word: 'come', image: {uri: 'https://api.arasaac.org/api/pictograms/32669' }, type: 'word' },
      { id: 'IW10', word: 'have', image: {uri: 'https://api.arasaac.org/api/pictograms/7271' }, type: 'word' },
      { id: 'IW11', word: 'he', image: {uri: 'https://api.arasaac.org/api/pictograms/6481' }, type: 'word' },
      { id: 'IW12', word: 'more', image: {uri: 'https://api.arasaac.org/api/pictograms/3220' }, type: 'word' },
      { id: 'IW13', word: "where", image: {uri: 'https://api.arasaac.org/api/pictograms/7764' }, type: 'word' },
      { id: 'IW14', word: "also", image: {uri: 'https://api.arasaac.org/api/pictograms/11591' }, type: 'word' },
      { id: 'IW15', word: "be", image: {uri: 'https://api.arasaac.org/api/pictograms/36480' }, type: 'word' },
      { id: 'IW16', word: 'we', image: {uri: 'https://api.arasaac.org/api/pictograms/7186' }, type: 'word' },
      { id: 'IW17', word: 'finished', image: {uri: 'https://api.arasaac.org/api/pictograms/28429' }, type: 'word' },
      { id: 'IW18', word: 'who', image: {uri: 'https://api.arasaac.org/api/pictograms/9853' }, type: 'word' },
      { id: 'IW19', word: "do", image: {uri: 'https://api.arasaac.org/api/pictograms/11749' }, type: 'word' },
      { id: 'IW20', word: "watch", image: {uri: 'https://api.arasaac.org/api/pictograms/7230' }, type: 'word' },
      
    ]
 },

 { id: 'c7', word: 'Questions', image: {uri: 'https://api.arasaac.org/api/pictograms/7217?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'Q1', word: 'What?', image: {uri: 'https://api.arasaac.org/api/pictograms/32792' }, type: 'word' },
      { id: 'Q2', word: 'When?', image: {uri: 'https://api.arasaac.org/api/pictograms/32874' }, type: 'word' },
      { id: 'Q3', word: 'Who?', image: {uri: 'https://api.arasaac.org/api/pictograms/10276' }, type: 'word' },
      { id: 'Q4', word: "Where?", image: {uri: 'https://api.arasaac.org/api/pictograms/7764' }, type: 'word' },
      { id: 'Q5', word: 'How?', image: {uri: 'https://api.arasaac.org/api/pictograms/22619' }, type: 'word' },
      { id: 'Q6', word: 'Why?', image: {uri: 'https://api.arasaac.org/api/pictograms/24763' }, type: 'word' },
      { id: 'Q7', word: "How many?", image: {uri: 'https://api.arasaac.org/api/pictograms/7073' }, type: 'word' },
      { id: 'Q8', word: "What time is it?", image: {uri: 'https://api.arasaac.org/api/pictograms/29175' }, type: 'word' },
      { id: 'Q9', word: 'What is your name?', image: {uri: 'https://api.arasaac.org/api/pictograms/7061' }, type: 'word' },
      { id: 'Q10', word: 'Can you help me?', image: {uri: 'https://api.arasaac.org/api/pictograms/7171' }, type: 'word' },
      ]
 },

 { id: 'c8', word: 'Body', image: {uri: 'https://api.arasaac.org/api/pictograms/6473?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'B1', word: 'head', image: {uri: 'https://api.arasaac.org/api/pictograms/2673' }, type: 'word' },
      { id: 'B2', word: 'nose', image: {uri: 'https://api.arasaac.org/api/pictograms/2887' }, type: 'word' },
      { id: 'B3', word: 'mouth', image: {uri: 'https://api.arasaac.org/api/pictograms/2663' }, type: 'word' },
      { id: 'B4', word: "tooth", image: {uri: 'https://api.arasaac.org/api/pictograms/10267' }, type: 'word' },
      { id: 'B5', word: 'eye', image: {uri: 'https://api.arasaac.org/api/pictograms/6573' }, type: 'word' },
      { id: 'B6', word: 'neck', image: {uri: 'https://api.arasaac.org/api/pictograms/2727' }, type: 'word' },
      { id: 'B7', word: "belly", image: {uri: 'https://api.arasaac.org/api/pictograms/2786' }, type: 'word' },
      { id: 'B8', word: "arm", image: {uri: 'https://api.arasaac.org/api/pictograms/2669' }, type: 'word' },
      { id: 'B9', word: 'hand', image: {uri: 'https://api.arasaac.org/api/pictograms/2928' }, type: 'word' },
      { id: 'B10', word: 'ear', image: {uri: 'https://api.arasaac.org/api/pictograms/2871' }, type: 'word' },
      { id: 'B11', word: 'back', image: {uri: 'https://api.arasaac.org/api/pictograms/2748' }, type: 'word' },
      { id: 'B12', word: 'glasses', image: {uri: 'https://api.arasaac.org/api/pictograms/3329' }, type: 'word' },
      { id: 'B13', word: "it freezes me", image: {uri: 'https://api.arasaac.org/api/pictograms/7109' }, type: 'word' },
      { id: 'B14', word: "I have a fever", image: {uri: 'https://api.arasaac.org/api/pictograms/32530' }, type: 'word' },
      { id: 'B15', word: "leg", image: {uri: 'https://api.arasaac.org/api/pictograms/8666' }, type: 'word' },
      { id: 'B16', word: "I'm sick", image: {uri: 'https://api.arasaac.org/api/pictograms/7040' }, type: 'word' },
      { id: 'B17', word: 'I have pain', image: {uri: 'https://api.arasaac.org/api/pictograms/30620' }, type: 'word' },
      { id: 'B18', word: 'it itches me', image: {uri: 'https://api.arasaac.org/api/pictograms/11356' }, type: 'word' },
      { id: 'B19', word: "I feel sick", image: {uri: 'https://api.arasaac.org/api/pictograms/7303' }, type: 'word' },
      { id: 'B20', word: "foot", image: {uri: 'https://api.arasaac.org/api/pictograms/25327' }, type: 'word' },
      
    ]
 },

 { id: 'c9', word: 'Colors', image: {uri: 'https://api.arasaac.org/api/pictograms/5968?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'C1', word: 'Red', image: {uri: 'https://api.arasaac.org/api/pictograms/2808' }, type: 'word' },
      { id: 'C2', word: 'Blue', image: {uri: 'https://api.arasaac.org/api/pictograms/4869' }, type: 'word' },
      { id: 'C3', word: 'Light Blue', image: {uri: 'https://api.arasaac.org/api/pictograms/3355' }, type: 'word' },
      { id: 'C4', word: "Green", image: {uri: 'https://api.arasaac.org/api/pictograms/4887' }, type: 'word' },
      { id: 'C5', word: 'Light Green', image: {uri: 'https://api.arasaac.org/api/pictograms/4886' }, type: 'word' },
      { id: 'C6', word: 'Purple', image: {uri: 'https://api.arasaac.org/api/pictograms/2907' }, type: 'word' },
      { id: 'C7', word: "Yellow", image: {uri: 'https://api.arasaac.org/api/pictograms/2648' }, type: 'word' },
      { id: 'C8', word: "Orange", image: {uri: 'https://api.arasaac.org/api/pictograms/2888' }, type: 'word' },
      { id: 'C9', word: 'Pink', image: {uri: 'https://api.arasaac.org/api/pictograms/2807' }, type: 'word' },
      { id: 'C10', word: 'Brown', image: {uri: 'https://api.arasaac.org/api/pictograms/2923' }, type: 'word' },
      { id: 'C11', word: 'White', image: {uri: 'https://api.arasaac.org/api/pictograms/8043' }, type: 'word' },
      { id: 'C12', word: 'Black', image: {uri: 'https://api.arasaac.org/api/pictograms/2886' }, type: 'word' },
      { id: 'C13', word: "Colorful", image: {uri: 'https://api.arasaac.org/api/pictograms/5968' }, type: 'word' },
      { id: 'C14', word: "Striped", image: {uri: 'https://api.arasaac.org/api/pictograms/7225' }, type: 'word' },
      { id: 'C15', word: "With Dots", image: {uri: 'https://api.arasaac.org/api/pictograms/7776' }, type: 'word' },
      { id: 'C16', word: "With Print", image: {uri: 'https://api.arasaac.org/api/pictograms/37897' }, type: 'word' },
      { id: 'C17', word: 'With Floral Pattern', image: {uri: 'https://api.arasaac.org/api/pictograms/11264' }, type: 'word' },
      { id: 'C18', word: 'What Color?', image: {uri: 'https://api.arasaac.org/api/pictograms/7075' }, type: 'word' },      
    ]
 },

 { id: 'c10', word: 'Interaction', image: {uri: 'https://api.arasaac.org/api/pictograms/37217?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'I1', word: 'play with me', image: {uri: 'https://api.arasaac.org/api/pictograms/35775' }, type: 'word' },
      { id: 'I2', word: 'read to me', image: {uri: 'https://api.arasaac.org/api/pictograms/7141' }, type: 'word' },
      { id: 'I3', word: 'sing to me', image: {uri: 'https://api.arasaac.org/api/pictograms/6960' }, type: 'word' },
      { id: 'I4', word: "please help me", image: {uri: 'https://api.arasaac.org/api/pictograms/19524' }, type: 'word' },
      { id: 'I5', word: "tell me a joke", image: {uri: 'https://api.arasaac.org/api/pictograms/21537' }, type: 'word' },
      { id: 'I6', word: 'hug me', image: {uri: 'https://api.arasaac.org/api/pictograms/6023' }, type: 'word' },
      { id: 'I7', word: 'tickle me', image: {uri: 'https://api.arasaac.org/api/pictograms/27833' }, type: 'word' },
      { id: 'I8', word: "please turn me around", image: {uri: 'https://api.arasaac.org/api/pictograms/26728' }, type: 'word' },
      { id: 'I9', word: "hide yourself", image: {uri: 'https://api.arasaac.org/api/pictograms/6493' }, type: 'word' },
      { id: 'I10', word: 'clap your hands', image: {uri: 'https://api.arasaac.org/api/pictograms/36682' }, type: 'word' },
      { id: 'I11', word: 'please scratch me', image: {uri: 'https://api.arasaac.org/api/pictograms/11356' }, type: 'word' },
      ]
 },

 { id: 'c11', word: 'Comments', image: {uri: 'https://api.arasaac.org/api/pictograms/32606?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'CM1', word: "That's Cool", image: {uri: 'https://api.arasaac.org/api/pictograms/11599' }, type: 'word' },
      { id: 'CM2', word: "That's OK", image: {uri: 'https://api.arasaac.org/api/pictograms/5397' }, type: 'word' },
      { id: 'CM3', word: 'I like that', image: {uri: 'https://api.arasaac.org/api/pictograms/37826' }, type: 'word' },
      { id: 'CM4', word: "I'm afraid", image: {uri: 'https://api.arasaac.org/api/pictograms/35535' }, type: 'word' },
      { id: 'CM5', word: 'I do not like it', image: {uri: 'https://api.arasaac.org/api/pictograms/7179' }, type: 'word' },
      { id: 'CM6', word: 'This is funny', image: {uri: 'https://api.arasaac.org/api/pictograms/24733' }, type: 'word' },
      { id: 'CM7', word: "That's bad", image: {uri: 'https://api.arasaac.org/api/pictograms/37825' }, type: 'word' },
      { id: 'CM8', word: "That's annoying", image: {uri: 'https://api.arasaac.org/api/pictograms/35539' }, type: 'word' },
      ]
 },

 { id: 'c12', word: 'Feelings', image: {uri: 'https://api.arasaac.org/api/pictograms/11476?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'F1', word: 'happy', image: {uri: 'https://api.arasaac.org/api/pictograms/35547' }, type: 'word' },
      { id: 'F2', word: 'sad', image: {uri: 'https://api.arasaac.org/api/pictograms/35545' }, type: 'word' },
      { id: 'F3', word: 'angry', image: {uri: 'https://api.arasaac.org/api/pictograms/35539' }, type: 'word' },
      { id: 'F4', word: "nervous", image: {uri: 'https://api.arasaac.org/api/pictograms/30485' }, type: 'word' },
      { id: 'F5', word: "confused", image: {uri: 'https://api.arasaac.org/api/pictograms/35541' }, type: 'word' },
      { id: 'F6', word: 'scared', image: {uri: 'https://api.arasaac.org/api/pictograms/35535' }, type: 'word' },
      { id: 'F7', word: 'excited', image: {uri: 'https://api.arasaac.org/api/pictograms/39090' }, type: 'word' },
      { id: 'F8', word: "bored", image: {uri: 'https://api.arasaac.org/api/pictograms/35531' }, type: 'word' },
      { id: 'F9', word: "jealous", image: {uri: 'https://api.arasaac.org/api/pictograms/36911' }, type: 'word' },
      { id: 'F10', word: 'loved', image: {uri: 'https://api.arasaac.org/api/pictograms/6600' }, type: 'word' },
      { id: 'F11', word: 'concerned', image: {uri: 'https://api.arasaac.org/api/pictograms/26986' }, type: 'word' },
      ]
 },
 
  { 
    id: 'c13', 
    word: 'Animals', 
    image: {uri: 'https://api.arasaac.org/api/pictograms/6901?download=false&plural=true&color=true'}, 
    type: 'category',
    subWords: [
      { id: 'A1', word: 'Dog', image: {uri: 'https://api.arasaac.org/api/pictograms/7202'}, type: 'word' },
      { id: 'A2', word: 'Cat', image: {uri: 'https://api.arasaac.org/api/pictograms/9881'}, type: 'word' },
      { id: 'A3', word: 'Fish', image: {uri: 'https://api.arasaac.org/api/pictograms/2520'}, type: 'word' },
      { id: 'A4', word: 'Swan', image: {uri: 'https://api.arasaac.org/api/pictograms/2337'}, type: 'word' },
      { id: 'A5', word: 'Bird', image: {uri: 'https://api.arasaac.org/api/pictograms/26270'}, type: 'word' },
      { id: 'A6', word: 'Bear', image: {uri: 'https://api.arasaac.org/api/pictograms/2488'}, type: 'word' },
      { id: 'A7', word: 'Tiger', image: {uri: 'https://api.arasaac.org/api/pictograms/2590'}, type: 'word' },
      { id: 'A8', word: 'Wolf', image: {uri: 'https://api.arasaac.org/api/pictograms/5892'}, type: 'word' },
    ]
  },

  { 
    id: 'c14', 
    word: 'Small Talk', 
    image: {uri: 'https://api.arasaac.org/api/pictograms/36398?download=false&plural=true&color=true'}, 
    type: 'category',
    subWords: [
      { id: 'S1', word: 'Hello', image: {uri: 'https://api.arasaac.org/api/pictograms/6522'}, type: 'word' },
      { id: 'S2', word: 'When are you coming back', image: {uri: 'https://api.arasaac.org/api/pictograms/22621'}, type: 'word' },
      { id: 'S3', word: 'I am in a bad mood', image: {uri: 'https://api.arasaac.org/api/pictograms/35539'}, type: 'word' },
      { id: 'S4', word: 'How are you?', image: {uri: 'https://api.arasaac.org/api/pictograms/10273'}, type: 'word' },
      { id: 'S5', word: 'I am fine', image: {uri: 'https://api.arasaac.org/api/pictograms/13630'}, type: 'word' },
      { id: 'S6', word: 'Where do you live?', image: {uri: 'https://api.arasaac.org/api/pictograms/11603'}, type: 'word' },
      { id: 'S7', word: 'Bye', image: {uri: 'https://api.arasaac.org/api/pictograms/6028'}, type: 'word' },
      { id: 'S8', word: 'Shall we meet again?', image: {uri: 'https://api.arasaac.org/api/pictograms/11315'}, type: 'word' },
    ]
  },

  { id: 'c15', word: 'Properties', image: {uri: 'https://api.arasaac.org/api/pictograms/32586?download=false&plural=true&color=true'}, type: 'category', 
    subWords: [
      { id: 'P1', word: 'quite', image: {uri: 'https://api.arasaac.org/api/pictograms/6071' }, type: 'word' },
      { id: 'P2', word: 'loud', image: {uri: 'https://api.arasaac.org/api/pictograms/7157' }, type: 'word' },
      { id: 'P3', word: 'cold', image: {uri: 'https://api.arasaac.org/api/pictograms/26865' }, type: 'word' },
      { id: 'P4', word: "hot", image: {uri: 'https://api.arasaac.org/api/pictograms/26716' }, type: 'word' },
      { id: 'P5', word: 'full', image: {uri: 'https://api.arasaac.org/api/pictograms/31190' }, type: 'word' },
      { id: 'P6', word: 'empty', image: {uri: 'https://api.arasaac.org/api/pictograms/26527' }, type: 'word' },
      { id: 'P7', word: "wet", image: {uri: 'https://api.arasaac.org/api/pictograms/25253' }, type: 'word' },
      { id: 'P8', word: "dry", image: {uri: 'https://api.arasaac.org/api/pictograms/25437' }, type: 'word' },
      { id: 'P9', word: 'clean', image: {uri: 'https://api.arasaac.org/api/pictograms/26172' }, type: 'word' },
      { id: 'P10', word: 'dirty', image: {uri: 'https://api.arasaac.org/api/pictograms/26459' }, type: 'word' },
      { id: 'P11', word: 'big', image: {uri: 'https://api.arasaac.org/api/pictograms/4658' }, type: 'word' },
      { id: 'P12', word: 'small', image: {uri: 'https://api.arasaac.org/api/pictograms/4716' }, type: 'word' },
      { id: 'P13', word: 'fast', image: {uri: 'https://api.arasaac.org/api/pictograms/5306' }, type: 'word' },
      { id: 'P14', word: 'slow', image: {uri: 'https://api.arasaac.org/api/pictograms/4676' }, type: 'word' },
      { id: 'P15', word: 'whole', image: {uri: 'https://api.arasaac.org/api/pictograms/5596' }, type: 'word' },
      { id: 'P16', word: 'broken', image: {uri: 'https://api.arasaac.org/api/pictograms/32388' }, type: 'word' },
      ]
 },

 { 
    id: 'c16', 
    word: 'Care', 
    image: {uri: 'https://api.arasaac.org/api/pictograms/32576?download=false&plural=true&color=true'}, 
    type: 'category',
    subWords: [
      { id: 'HH1', word: 'wash', image: {uri: 'https://api.arasaac.org/api/pictograms/8977'}, type: 'word' },
      { id: 'HH2', word: 'have a shower', image: {uri: 'https://api.arasaac.org/api/pictograms/26803'}, type: 'word' },
      { id: 'HH3', word: 'bathe', image: {uri: 'https://api.arasaac.org/api/pictograms/6058'}, type: 'word' },
      { id: 'HH4', word: 'cut nails', image: {uri: 'https://api.arasaac.org/api/pictograms/10152'}, type: 'word' },
      { id: 'HH5', word: 'wash hair', image: {uri: 'https://api.arasaac.org/api/pictograms/8616'}, type: 'word' },
      { id: 'HH6', word: 'change bandage', image: {uri: 'https://api.arasaac.org/api/pictograms/7295'}, type: 'word' },
      { id: 'HH7', word: 'cut hair', image: {uri: 'https://api.arasaac.org/api/pictograms/27696'}, type: 'word' },
      ]
  },
];