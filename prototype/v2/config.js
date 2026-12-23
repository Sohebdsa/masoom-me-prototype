/* What the app contains. Most changes are made here and nowhere else. */

/* The position in this list is the category number used by "c" below. Add new ones at the end. */
const CATS=['Material distribution','Science practicals','Student sessions and lists','E-learning log','Library','Meetings'];

/* One line per form. Never change or reuse an id: saved records point to it.
   type    which form layout to use (see forms.js)
   returns students can give the item back
   named   the School Leader types the item name
   titled  given out book by book, from the book list */
const FORMS=[
  {id:1,c:0,type:'dist',n:'Notebooks',unit:'notebooks'},
  {id:2,c:0,type:'dist',n:'Textbooks',unit:'books',returns:true,titled:true},
  {id:3,c:0,type:'dist',n:'21 Apekshit Sets',unit:'sets',returns:true},
  {id:4,c:0,type:'dist',n:'Science Journals',unit:'journals'},
  {id:5,c:0,type:'dist',n:'Other Material',unit:'items',returns:true,named:true},
  {id:6,c:1,type:'sci',n:'July'},
  {id:7,c:1,type:'sci',n:'August'},
  {id:8,c:1,type:'sci',n:'September'},
  {id:9,c:1,type:'sci',n:'November'},
  {id:10,c:1,type:'sci',n:'December'},
  {id:11,c:1,type:'sci',n:'January'},
  {id:12,c:1,type:'sci',n:'February'},
  {id:13,c:1,type:'sci',n:'March'},
  {id:14,c:2,type:'alumni',n:'Alumni Association'},
  {id:15,c:2,type:'sess',n:'Child Right Session'},
  {id:16,c:2,type:'sess',n:'Life Skills Session'},
  {id:17,c:2,type:'sess',n:'Monitor Selection'},
  {id:18,c:3,type:'elearn',n:'E-Learning Sessions'},
  {id:19,c:4,type:'lib',n:'Reading Record'},
  {id:20,c:5,type:'meet',n:'SMDC / Staff Meeting'}
];

/* The starting book list. SAMPLE TITLES: replace with Masoom's real list. Never change or reuse an id.
   Books added in the app are kept with the other saved data. std '' = library book. */
const BOOKS=[
  ...['Marathi','Hindi','English','Mathematics','General Science','History and Civics','Geography'].map((n,i)=>({id:`8-${i}`,std:'8',n})),
  ...['Marathi','Hindi','English','Mathematics Part 1','Mathematics Part 2','Science and Technology','History and Political Science','Geography'].map((n,i)=>({id:`9-${i}`,std:'9',n})),
  ...['Marathi','Hindi','English','Mathematics Part 1','Mathematics Part 2','Science Part 1','Science Part 2','History and Political Science','Geography'].map((n,i)=>({id:`10-${i}`,std:'10',n})),
  {id:'lib-0',std:'',n:'Shyamchi Aai'},{id:'lib-1',std:'',n:'Panchatantra'}
];

/* Science experiments: month, then standard. Add new ones at the end of a list. */
const SCI={
July:{8:['Study of Lactobacilli'],9:['To detect the basic radicals and acidic radicals in the given situation'],10:['Survey of disaster management','To study characteristics of non-chordate animals']},
August:{8:['Observation of fungus'],9:['To find the pH of various solutions using pH paper and universal indicator'],10:['To study characteristics of chordate animals','Study of hibiscus flower']},
September:{8:['Study of balanced and unbalanced forces'],9:['Use universal indicator to detect the acid, base and salt in the given solution'],10:['Study of ecosystems','Study of binary fission in Amoeba and budding in Hydra']},
November:{8:['Study of the types of inertia'],9:['To find the focal length of a concave mirror'],10:['Identification of halide ions: chlorine, bromine and iodine','Verification of the laws of refraction of light']},
December:{8:["Study of Archimedes' principle"],9:['Study of reflection of sound'],10:['Study of refraction of light through a glass prism','Determination of the focal length of a convex lens','Male and female reproductive system','Organic fertilizers']},
January:{8:['Physical and chemical properties of metals and non-metals'],9:['Study of hibiscus and tuberose','Food chain']},
February:{8:['Identification of acids and bases using indicators'],9:['Wealth from waste','Temporary mounting of onion peels']},
March:{8:['Study of the laws of reflection using a plane mirror'],9:['Hybrid and local varieties of banana']}};

/* Standards to choose from. The office can add more in the app. */
const STDS=['1','2','3','4','5','6','7','8','9','10'].map(n=>[n,'Std '+n]);
const PAGE_SIZE=25;

/* Marathi labels. Anything missing is shown in English. */
const MR={'Stock':'साठा','Students':'विद्यार्थी','Add student':'विद्यार्थी जोडा','Confirm count':'मोजणी निश्चित करा','Is this already recorded?':'ही नोंद आधीच झाली आहे का?','Go back and check':'मागे जाऊन तपासा','Save anyway':'तरीही जतन करा','Search':'शोधा','Category':'प्रकार','All':'सर्व','New record':'नवीन नोंद','Profile':'प्रोफाइल','Sign out':'बाहेर पडा','Next to record':'पुढील नोंद','Start':'सुरू करा','Choose a form':'फॉर्म निवडा','Correct this record':'ही नोंद दुरुस्त करा','Home':'मुख्यपृष्ठ','Records':'नोंदी','Material distribution':'साहित्य वाटप','Science practicals':'विज्ञान प्रात्यक्षिक','Student sessions and lists':'विद्यार्थी सत्रे आणि याद्या','E-learning log':'ई-लर्निंग नोंद','Library':'ग्रंथालय','Meetings':'सभा','Notebooks':'वह्या','Textbooks':'पाठ्यपुस्तके','21 Apekshit Sets':'२१ अपेक्षित संच','Science Journals':'विज्ञान जर्नल','Other Material':'इतर साहित्य','July':'जुलै','August':'ऑगस्ट','September':'सप्टेंबर','November':'नोव्हेंबर','December':'डिसेंबर','January':'जानेवारी','February':'फेब्रुवारी','March':'मार्च','Alumni Association':'माजी विद्यार्थी संघ','Child Right Session':'बाल हक्क सत्र','Life Skills Session':'जीवन कौशल्य सत्र','Monitor Selection':'मॉनिटर निवड','E-Learning Sessions':'ई-लर्निंग सत्रे','Reading Record':'वाचन नोंद','SMDC / Staff Meeting':'एसएमडीसी / कर्मचारी सभा','Date':'तारीख','Standard':'इयत्ता','Submit':'सादर करा','Save correction':'दुरुस्ती जतन करा','Tick all':'सर्व निवडा','Untick all':'सर्व निवड काढा','Give out':'वाटप','Return':'परत','Quantity each':'प्रत्येकी संख्या','Remarks':'शेरा','Student strength':'विद्यार्थी संख्या'};
