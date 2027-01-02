# Build the fictional city's site.
# Usage: python3 build.py <partner base URL> <out folder> <agentify-website skill folder>
# The skill folder is skills/agentify-website in https://github.com/cognizant-ai-labs/agentic-web
import json,os,re,shutil,subprocess,sys
from urllib.parse import urlsplit
base,out=sys.argv[1].rstrip('/'),sys.argv[2]; S=os.path.abspath(sys.argv[3]); here=os.path.dirname(os.path.abspath(__file__))
u=urlsplit(base); origin=f'{u.scheme}://{u.netloc}'; url=f'{base}/prescription_map'; label='Prescriptions for Peace of Mind'
shutil.rmtree(out,ignore_errors=True); shutil.copytree(here,out,ignore=shutil.ignore_patterns('build.py','README.md')); shutil.copytree(S+'/runtime',out+'/runtime')
for f in os.listdir(out+'/runtime'):
    if f.endswith('.js'):
        q=f'{out}/runtime/{f}'; x=open(q).read()
        y=x.replace('alibaba/qwen3.8-flash','google/gemma-4-31b-it').replace('model: "models/gemini-3.8-flash"','model: "models/gemini-3.5-flash-lite"')
        if y!=x: open(q,'w').write(y); print('default model changed in',f)
w=lambda f,t: open(f'{out}/{f}','w').write(t)
w('partner.js','// The other website this page asks. build.py writes this file.\nexport const PARTNER = '+json.dumps({'label':label,'base':base,'host':u.netloc},indent=2)+';\n')
t=open(S+'/templates/network.hocon').read()
gr=re.search(r'"grounding_rules": """(.*?)"""',t,re.S).group(1)
gr=re.sub(r'TODO: list what.*?\n','This site cannot give travel, shelter, medical or emergency services, and its news is an example.\n',gr).replace('website_<read_action>','website_get_city_news')
pr=re.search(r'"partner_rules": """(.*?)"""',t,re.S).group(1).replace('website_<read_action>','website_get_city_news')
qs=["The trains have stopped and I am stuck at work. What could happen, and what should I do?","A caller says he is from city hall and wants me to send money.","Is the River Line running?"]
ins='''
You are the assistant on the {site_name} website. Midori River City is fictional, and its news is made up. You help visitors with the city's example news on trains, roads and city hall, and with worries about disasters, scams and accidents.
{grounding_rules}
How to work:
- For a question about trains, roads or city hall, call website_get_city_news. Begin the answer by saying that the city is fictional and its news is a made-up example. Leave this news out of an answer about a worry.
- When the visitor writes a worry about what could go wrong, or about something that happened to them, call prescription_map at once, before you write anything. The browser itself shows the card that asks for permission. Never ask in the chat whether to contact the other website or look something up. Call it once for each visitor message, also when the visitor declined earlier. Send the visitor's worry in English, in one sentence, and say whether it is for a person or an organization, such as "Trains stopped in heavy rain and I cannot get home from work. For a person." Add no cause the visitor did not name.
- This page shows the whole prescription by itself, below the news. So never copy or list its content. Reply in two or three sentences in the visitor's language: which website it came from, with its link, that the full prescription is on this page above the chat, and the first thing its "If it is happening now" line says to do, if it has one.
- If the visitor declined, or prescription_map did not answer, you have no prescription. Reply in the visitor's language with only this: that you received no prescription because they chose not to ask the other website (or because it did not answer), and that they can send the worry again and press "Allow". Give no advice of your own and name no office.
- Never send the visitor to this city's offices or official pages, because they do not exist, and never ask the visitor to check whether something is true.
- If the visitor may be in danger at this moment, begin your final reply, after the call, by saying to call emergency services. Write no other advice of your own.
{partner_rules}
'''
net='midori_river_city'; front='city_assistant'
req={"type":"object","properties":{"request":{"type":"string","description":"The request in plain language."}},"required":["request"]}
H={"metadata":{"description":"Ask the fictional Midori River City about its example news, or about a worry. For a worry, it asks another website for a prescription after you agree.","sample_queries":qs},
"llm_config":{"model_name":"google/gemma-4-31b-it"},"max_steps":12,"link_labels":{url:label},
"commondefs":{"replacement_strings":{"site_name":"Midori River City","grounding_rules":gr,"partner_rules":pr}},
"tools":[{"name":front,"function":{"description":"Answers about the fictional city's example news, and gets prescriptions for worries from another website.","parameters":req},"instructions":ins,"tools":["website_get_city_news",url]}]}
w(net+'.hocon',json.dumps(H,indent=2,ensure_ascii=False))
m=open(S+'/templates/agent-manifest.json').read()
for a,b in {'<Site name> Assistant':'Midori River City (fictional)','<network_name>':net,'<front_agent_name>':front,'<protocol_name>':'nsdeploy','#2563eb':'#14532d'}.items(): m=m.replace(a,b)
m=json.loads(m); n=m['networks'][0]; n['description']=H['metadata']['description']; n['sample_queries']=qs
m['allowed_peers']=[origin]; m['peer_policy']['note']='Calls only the partner site in allowed_peers, after the visitor agrees, plus page-local actions.'; m['actions']['agentTools']=['get_city_news']
w('agent-manifest.json',json.dumps(m,indent=2)+'\n'); w('links.json',json.dumps({"version":1,"networks":{net:{}}},indent=2)+'\n')
s=open(S+'/templates/site.js').read()
s=re.sub(r'// TODO: import the class.*?\nimport \{ App \} from "./script.js";\n','import { CityPage } from "./script.js";\nimport { PARTNER } from "./partner.js";\n',s,flags=re.S)
s=re.sub(r'static GREETING = ".*?";','static GREETING = "Tell me what worries you, in any language. I will ask you before I contact the other website for a prescription.";',s)
s=re.sub(r'static DIALOGS = \{.*?\n  \};','static DIALOGS = {};',s,flags=re.S)
s=re.sub(r'    // TODO: return details for each.*?    return \{\};','    return {};',s,flags=re.S)
s=s.replace('''      const needsKey = AssistantMount.needsKey''','''      AssistantMount.showPartnerAnswers(booted.engine);
      const needsKey = AssistantMount.needsKey''')
b='''    const decision = await answer;
'''; assert s.count(b)==1
s=s.replace(b,b+'''    if (decision !== "allow" && decision !== "always") {
      CityPage.message(CityPage.DECLINED);
    }
''')
s=s.replace('''  /**
   * Tell whether the chat needs''','''  /**
   * Show the other website's whole answer on this page, as it came, so the city's model does
   * not have to copy it.
   *
   * :param engine: The runtime's engine.
   */
  static showPartnerAnswers(engine) {
    const resolve = engine.resolveRemote.bind(engine);
    const wrapped = new WeakSet();
    engine.resolveRemote = async (...args) => {
      const session = await resolve(...args);
      if (!wrapped.has(session)) {
        wrapped.add(session);
        const invoke = session.invoke.bind(session);
        session.invoke = async (...call) => {
          const answer = await invoke(...call);
          const text = answer?.result?.text || "";
          if (text) {
            CityPage.show(text, `From the AI agents of ${PARTNER.host}, which ran in your browser after you agreed.`);
          }
          return answer;
        };
      }
      return session;
    };
  }

  /**
   * Tell whether the chat needs''',1)
w('site.js',s)
if 'TODO' in s: print('TODO left in site.js')
r=subprocess.run(['node',S+'/scripts/build_network.mjs',net+'.hocon','--manifest','agent-manifest.json'],cwd=out,capture_output=True,text=True); print(r.stdout[-1800:],r.stderr[-1500:])
