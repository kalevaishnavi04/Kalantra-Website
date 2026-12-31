/* Approved Kalantra information. The chat uses it for its built-in answers and the server gives it to the AI model.
   TEAM: edit answers here. Only add facts the company has approved. */
(function(global){
'use strict';
const FALLBACK="I'm sorry, I don't have verified information about that yet. Please contact the KALANTRA team for further details.";
const CONTACT={t:'Contact page',u:'contact/'},CAREER={t:'Career page',u:'careers/'},ECO={t:'Creative Ecosystem',u:'use-cases/'},
  FAQ={t:'FAQ',u:'faq/'},LINKEDIN={t:'LinkedIn',u:'https://www.linkedin.com/company/kalantra/home/'};

/* k: words and phrases that point to this answer. a: short answer. m: extra detail for "tell me more". */
const TOPICS=[
{id:'what',k:['what is kalantra','about kalantra','tell me about kalantra','what is this','what does kalantra do','explain kalantra','introduce','what kind of platform','what kind of creative platform','what type of platform'],
 a:'Kalantra is an upcoming creative intelligence platform for image, video, audio, voice and music, from Lens and Logic. It is still in development.',
 m:'It is planned as one studio where an idea can become images, video, voiceover, music and sound effects, with an assistant called Tantra to guide the work. What you see on this website are illustrations of the planned product.',l:[{t:'Our Vision',u:'about/'}]},
{id:'purpose',k:['purpose','goal','aim','mission','why kalantra','problem','vision','why was it','benefit','benefits','difference','different'],
 a:'Kalantra aims to reduce the jumping between separate creative tools. You describe an idea and shape it in one connected environment, so you create more and manage less.',
 m:'Today an image often comes from one tool, the edit from another and the voiceover from a third. Kalantra is planned to connect these steps, with Tantra guiding a project from one stage to the next.',l:[{t:'Our Vision',u:'about/'}]},
{id:'company',k:['who is developing','who develops','who is making','who made','who makes','who built','who is building','who is behind','developer','lens and logic','parent company','company','founder','ceo','coo','team','who owns','company information'],
 a:'Kalantra is a Lens and Logic company: Lens and Logic is the parent company developing it.',
 m:'The team listed on this website is Dhanyasi Prem Sagar (Founder) and Navneet Raj (COO).',l:[{t:'Meet the team',u:'about/#team'}]},
{id:'address',k:['address','location','located','where are you','where is kalantra','where is the company','office','iit madras','chennai','headquarters','visit'],
 a:'Sudha and Shankar Innovation Hub, Nirmaan, Indian Institute of Technology Madras, Chennai – 600036, Tamil Nadu, India.',
 m:'You can write to the team before visiting through the contact page.',l:[CONTACT]},
{id:'capabilities',k:['capabilities','capability','features','feature','what can','what can i create','what can it do','what can i make','what can kalantra','offer','offers','services'],
 a:'The planned capabilities are image generation and editing, video generation and editing, voice and music generation, audio processing, sound effects and speech-to-text, with Tantra guiding the workflow. None of these is available yet.',
 m:'They are meant to work as one platform: a connected workspace, direction from your own words, pieces that share one brief, refinement beside creation, and guided workflows.',l:[{t:'The platform',u:'#capabilities'}]},
{id:'how',k:['how is kalantra planned to work','planned to work','how does it work','how does kalantra work','how it works','how will it work','how do i use','process','steps','how to create'],
 a:'It is planned in three steps: Describe what you imagine, Create pictures, motion and sound in one place, then Refine until it feels right.',
 m:'A sentence, a mood or a full brief is enough to begin. A single idea could grow into key visuals, a video, voice and music, and a transcript, without being rebuilt at each step.',l:[{t:'How it works',u:'#how'}]},
{id:'studios',k:['studio','studios','creative studios'],
 a:'Four studios are planned: Image, Video, Audio, and Voice and Music. Each is a focused view of the same platform.',
 m:'Image covers generation and editing; Video covers generation and editing; Audio covers processing, effects and speech-to-text; Voice and Music covers voice and music generation.',l:[{t:'Explore Studios',u:'#studios'}]},
{id:'image',k:['image','images','picture','pictures','photo','photos','visuals','artwork','thumbnail','image workflows'],
 a:'Image generation and image editing are planned. You describe an idea, see it take visual form and refine it.',
 m:'The result is meant to carry into the video studio or be matched with a soundtrack, inside the same platform.',l:[{t:'AI Image Studio',u:'capabilities/image-studio/'}]},
{id:'video',k:['video','videos','motion','footage','clip','clips','video workflows'],
 a:'Video generation and video editing are planned, from short attention-grabbing content to the sequences of a film workflow.',
 m:'An idea, a script or an image is meant to become moving footage that you can then cut, refine and shape.',l:[{t:'AI Video Studio',u:'capabilities/video-studio/'}]},
{id:'audio',k:['audio','sound','sounds','sound effects','audio processing','audio workflows'],
 a:'Audio processing and sound effects are planned, along with speech-to-text.',
 m:'Audio processing is meant to clean up, balance and improve recorded sound. Sound effects are planned as a way to add atmosphere from a description.',l:[{t:'AI Audio Studio',u:'capabilities/audio-studio/'}]},
{id:'music',k:['music','song','songs','soundtrack','music generation'],
 a:'Music generation is planned, to help you create music that fits the mood of your work.',
 m:'It sits in the Voice and Music studio and is meant to work alongside the video and audio studios.',l:[{t:'AI Voice and Music',u:'capabilities/voice-and-music/'}]},
{id:'voice',k:['voice','voices','voiceover','voiceovers','narration','text to speech','voice generation','voice workflows'],
 a:'A voice generator is planned, turning written words into spoken voice for narration, voiceovers and characters.',
 m:'You would be able to pair it with the video and audio studios to finish a piece in one place, once it is available.',l:[{t:'AI Voice and Music',u:'capabilities/voice-and-music/'}]},
{id:'speech',k:['speech to text','transcript','transcripts','transcription','captions','subtitles'],
 a:'Speech-to-text is planned, turning spoken words into written transcripts.',
 m:'Transcripts are useful for captions, notes and reworking recorded material.',l:[{t:'Speech-to-text',u:'capabilities/audio-studio/#speech-to-text'}]},
{id:'editing',k:['edit','editing','refine','refinement','improve','polish'],
 a:'Editing is planned beside creation: image editing, video editing and audio processing, so improving a piece is part of making it.',
 m:'You are meant to adjust a picture, cut footage or balance sound, then carry the improved version into the rest of the project.',l:[{t:'The platform',u:'#capabilities'}]},
{id:'workspace',k:['workspace','one place','unified','all in one','connected'],
 a:'Kalantra is planned as one connected workspace for visual, motion and sound work, so a project does not travel between unrelated apps.',
 m:'You would start a project, open the studio you need and keep building from the same idea.',l:[{t:'The platform',u:'#capabilities'}]},
{id:'workflows',k:['workflow','workflows','guided','creative workflows'],
 a:'Guided creative workflows are planned to carry a project from the first spark to the finished piece.',
 m:'A planned example: your idea, then key visuals, video, voice and music, and a transcript.',l:[{t:'How workflows connect',u:'about/#together'}]},
{id:'tantra',k:['tantra','assistant in kalantra','ai assistant'],
 a:'Tantra is the Kalantra AI assistant, planned as the place where an idea starts and from where every tool is guided. It is still under development.',
 m:'It is planned to understand the way you describe an idea, connect every tool and guide the workflow one step at a time.',l:[{t:'About Tantra',u:'#tantra-ai'}]},
{id:'intent',k:['understands intent','understand intent','understanding intent','intention','own words','describe my idea','describe an idea'],
 a:'Understanding intent is planned: you describe an idea in your own words, and Tantra turns it into a creative direction you can read, question and change.',
 m:'You might say what happens, how it should feel, who it is for and what you need. Tantra is still under development.',l:[{t:'About Tantra',u:'#tantra-ai'}]},
{id:'connect',k:['connects every tool','connect every tool','connects the tools','connect the tools','every tool'],
 a:'Kalantra is planned to link its image, video, audio, voice and music workflows through Tantra, so one idea can move across every medium.',
 m:'The aim is that you do not explain the idea again for each medium, and the pieces look and sound like one project.',l:[{t:'About Tantra',u:'#tantra-ai'}]},
{id:'guide',k:['guides the workflow','guide the workflow','guides workflow','guide my project','guides the project','step by step'],
 a:'Tantra is planned to suggest a path through a project one step at a time, from the first idea to the finished pieces. You stay in charge.',
 m:'A planned path: the idea, the direction, the pieces, refinement, then bringing it together.',l:[{t:'About Tantra',u:'#tantra-ai'}]},
{id:'audience',k:['who can use','who is it for','who is kalantra for','audience','target users','who should','suitable for','who will use'],
 a:'Kalantra is being designed for content creators, filmmakers, designers, startups, businesses and creative professionals.',
 m:'In short: anyone who wants to turn an idea into finished work. Ask me about any of these groups.',l:[ECO]},
{id:'creators',k:['content creator','content creators','creator','creators','youtuber','youtubers','podcaster','podcast','influencer','channel'],
 a:'For content creators, one idea is planned to grow into a video, a voiceover, a soundtrack and a written transcript in one place.',
 m:'Possible uses include channel videos, artwork, captions from transcripts and repurposing a recording.',l:[{t:'For content creators',u:'use-cases/#content-creators'}]},
{id:'filmmakers',k:['filmmaker','filmmakers','film','films','movie','movies','director','cinema'],
 a:'For filmmakers, video generation and editing are planned alongside sound effects, music and voice, so picture and sound take shape together.',
 m:'Possible uses include visualising a scene, moving tests, temporary sound for a cut and transcripts of dialogue.',l:[{t:'For filmmakers',u:'use-cases/#filmmakers'}]},
{id:'designers',k:['designer','designers','design','graphic'],
 a:'For designers, the plan is to explore bold visual ideas freely and refine them with intelligent image editing.',
 m:'Possible uses include concept exploration, precise refinement and motion studies from a still design.',l:[{t:'For designers',u:'use-cases/#designers'}]},
{id:'startups',k:['startup','startups','founder of a startup','small team','my startup','brand'],
 a:'For startups, Kalantra is planned as a single place for images, video and audio, to give a young brand its look, voice and sound.',
 m:'Possible uses include launch material, product explainers and regular social content.',l:[{t:'For startups',u:'use-cases/#startups'}]},
{id:'businesses',k:['business','businesses','enterprise','organisation','organization','marketing','campaign','campaigns'],
 a:'For businesses, Kalantra is being designed to help produce polished creative content for products, campaigns and teams.',
 m:'Tantra is planned to guide workflows from first idea to finished piece.',l:[{t:'For businesses',u:'use-cases/#businesses'}]},
{id:'professionals',k:['creative professional','creative professionals','professional','professionals','freelancer','freelancers','artist','artists','producer'],
 a:'For creative professionals, image, video, audio, voice and music are planned to come together in one studio.',
 m:'Possible uses include cross-media commissions, pitch concepts, sound design and scoring.',l:[{t:'For creative professionals',u:'use-cases/#creative-professionals'}]},
{id:'available',k:['available','available yet','is it live','live','launched','use it now','use it today','use kalantra now','ready','can i try','demo','sign up','is kalantra out'],
 a:'Not yet. Kalantra is still in development and a launch date has not been announced.',
 m:'You can join the early access list at the top of the home page to hear when there is news.',l:[{t:'Join early access',u:'#waitlist'}]},
{id:'join',k:['early access','waitlist','wait list','join the list','join','newsletter','notify me','updates','subscribe'],
 a:'Leave your email in the form at the top of the home page and the team will tell you when there is news.',
 m:'Your email is only used to tell you about Kalantra.',l:[{t:'Join early access',u:'#waitlist'}]},
{id:'contact',k:['contact','contact the team','how can i contact','email','mail','reach','get in touch','talk to','support','help from the team','enquiry','inquiry'],
 a:'Use the contact page, or email dhanyasipremsagar@gmail.com (Founder) or navneetrajraghuvanshi@gmail.com (COO).',
 m:'The contact page has a form for your name, phone number and message.',l:[CONTACT]},
{id:'careers',k:['career','careers','job','jobs','hiring','vacancy','vacancies','opening','openings','internship','work with you','work at kalantra','positions','opportunities'],
 a:'There are no open positions listed right now. You can still send a general application from the Career page.',
 m:'Write "General application" as the position. The areas of work are creative media, intelligent assistance and product experience.',l:[CAREER]},
{id:'apply',k:['how to apply','how do i apply','apply','application','resume','cv','send my resume'],
 a:'Open the Career page, fill in the form and attach your resume (PDF, DOC or DOCX, up to 5 MB). Write "General application" as the position.',
 m:'If the form cannot send, the page offers email instead.',l:[CAREER]},
{id:'social',k:['social','social media','linkedin','instagram','twitter','youtube','facebook','follow'],
 a:'Kalantra is on LinkedIn. Official Instagram, X and YouTube links have not been added to this website yet.',
 m:'Only use links published by the company.',l:[LINKEDIN]},
{id:'privacy',k:['privacy','my data','my email address','personal information','do you store'],
 a:'An email you leave for early access is only used to tell you about Kalantra. Please do not share passwords or sensitive details in this chat.',
 m:'For questions about your information, contact the team.',l:[CONTACT]},
{id:'website',k:['website','pages','where can i find','navigate','menu','insights','blog','faq'],
 a:'The website has Home, Our Vision, Platform, Creative Ecosystem, Career and Contact, plus an FAQ and Insights.',
 m:'Cards on the home page and Our Vision page open more detail when you click them.',l:[FAQ,{t:'Insights',u:'insights/'}]}
];

const norm=s=>' '+String(s).toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
const unknown=(note,links)=>({text:FALLBACK+(note?' '+note:''),links:links||[CONTACT],topic:null,fallback:true});
const reply=(t,more)=>({text:more?t.m:t.a,links:t.l,topic:t.id,fallback:false});

/* Built-in answering, used when no AI service is connected. It only ever returns approved text. */
function answer(question,lastTopic){
  const q=norm(question),bare=q.trim(),words=bare.split(' ').length;
  const last=TOPICS.find(t=>t.id===lastTopic);
  if(words<=4&&/^(hi|hello|hey|hii+|namaste|good (morning|afternoon|evening))( there| team| kalantra)?$/.test(bare))return {text:'Hello! Ask me about Kalantra, its planned capabilities, careers or how to contact the team.',links:[],topic:lastTopic,fallback:false};
  if(/^(ok |okay )?(thanks|thank you|thankyou|great|cool|nice)( so much| a lot)?$/.test(bare))return {text:'You are welcome. Is there anything else you would like to know about Kalantra?',links:[],topic:lastTopic,fallback:false};
  if(/^(bye|goodbye|see you)$/.test(bare))return {text:'Goodbye, and thanks for visiting Kalantra.',links:[],topic:lastTopic,fallback:false};
  if(/ (who are you|are you (a )?(bot|human|real|ai)) /.test(q))return {text:'I am the KALANTRA website assistant, an automated helper and not a person. I answer from approved Kalantra information.',links:[CONTACT],topic:lastTopic,fallback:false};
  if(/^(yes |please )?(tell me more|more|more details?|more info|explain( more| that| it)?|go on|continue|details( please)?|can you (explain|tell me) more|what else|elaborate)( about (it|that|this))?( please)?$/.test(bare))
    return last?reply(last,true):{text:'Sure. What would you like to know more about: the platform, how it works, who it is for, careers or contact details?',links:[],topic:null,fallback:false};

  /* things the company has not published: never guess */
  if(/ (price|prices|pricing|cost|costs|how much|subscription|paid|free|discount|fee|fees) /.test(q))return unknown('Pricing and plans have not been announced.');
  if(/ (launch|release) date | when .*(launch|launching|release|releasing|available|ready|live|coming) | launching /.test(q))return unknown('A launch date has not been announced.');
  if(/ (phone|phone number|contact number|mobile number|whatsapp|call you) /.test(q))return unknown('You can reach the team by email or through the contact page.');
  if(/ (salary|stipend|investor|investors|funding|revenue|valuation|how many (users|employees|people)|app store|play store|android|ios|iphone|download|mobile app|api) /.test(q))return unknown();

  let best=null,score=0;
  for(const t of TOPICS){
    let s=0;
    for(const key of t.k)if(q.includes(' '+key+' ')){const n=key.split(' ').length;s+=n>1?n*3:2}
    if(s>score){best=t;score=s}
  }
  if(best)return reply(best,/ (more detail|in detail|detailed|elaborate) /.test(q));
  if(bare==='kalantra')return reply(TOPICS[0]);
  return unknown();
}

const api={FALLBACK,TOPICS,answer,
  suggestions:['What is KALANTRA?','What are the main capabilities of KALANTRA?','Who can use KALANTRA?','How is KALANTRA planned to work?','Is KALANTRA available yet?','How can I contact the team?'],
  welcome:"Hello! Welcome to KALANTRA. I'm your AI Assistant. How can I help you today?"};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.KalantraKB=api;
})(this);
