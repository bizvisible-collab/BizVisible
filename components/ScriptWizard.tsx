import React, { useState } from 'react';
import { AudienceType, ObjectionType } from '../types';
import { MessageSquare, RefreshCw, ChevronRight, Copy, Phone, MessageCircle } from 'lucide-react';
import { generateScriptRefinement } from '../services/geminiService';

const ScriptWizard: React.FC = () => {
  const [audience, setAudience] = useState<AudienceType | null>(null);
  const [objection, setObjection] = useState<ObjectionType | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  // Hardcoded standard scripts (Baseline KW)
  const getScript = () => {
    if (!audience) return '';

    // Level 1: Openers
    if (!objection || objection === ObjectionType.NONE) {
      switch (audience) {
        case AudienceType.FRIEND:
        case AudienceType.FAMILY:
          return "Olá [Nome]! Como tens estado? Olha, estou a ligar por um motivo profissional, mas rápido. Como sabes, estou a dedicar-me a 100% ao imobiliário na KW. A minha meta é ajudar 5 famílias este mês a mudar de casa. A quem é que tu conheces que esteja a pensar comprar ou vender casa nos próximos tempos?";
        case AudienceType.ACQUAINTANCE:
          return "Olá [Nome], fala o [Teu Nome]. Tudo bem? Cruzámo-nos em [Local]. Lembrei-me de ti porque estou a expandir o meu negócio imobiliário na zona e queria perguntar: quem conheces no teu círculo que falou recentemente em mudar de casa?";
        case AudienceType.STRANGER:
          return "Bom dia/Boa tarde. O meu nome é [Teu Nome] da KW. Estou a contactar os proprietários desta zona porque tenho clientes interessados em viver aqui. Por acaso, já pensou qual seria o valor atual da sua casa no mercado de hoje?";
      }
    }

    // Level 2: Objections
    switch (objection) {
      case ObjectionType.NO_EXCLUSIVE:
        return "Compreendo perfeitamente, não quer ficar preso. Mas deixe-me perguntar: se eu lhe garantisse que, ao trabalhar em exclusivo comigo, a sua casa estaria exposta a TODOS os consultores do mercado (não só KW) e eu geriria tudo por si, defendendo o seu preço, isso faria sentido? O exclusivo não é para me proteger a mim, é para proteger o valor da sua casa.";
      case ObjectionType.NO_AGENCY:
        return "Entendo que queira poupar a comissão. Mas diga-me: o seu objetivo é poupar a comissão ou ficar com o máximo de dinheiro possível no bolso no final da venda? Estatisticamente, casas vendidas por profissionais atingem valores superiores que cobrem a comissão e ainda sobram. Posso mostrar-lhe os dados em 15 minutos?";
      case ObjectionType.NO_COMMISSION:
        return "Se eu lhe trouxesse um comprador hoje, disposto a pagar o valor que o Sr. quer, estaria disposto a pagar os meus honorários? (Se não) Então o problema não é a comissão, é o valor líquido que recebe. Vamos fazer as contas?";
      case ObjectionType.HIGH_COMMISSION:
        return "A comissão parece alta quando o valor percebido é baixo. O que é mais importante para si: uma comissão baixa ou vender a casa pelo preço máximo em tempo recorde? O barato sai caro quando a casa fica meses no mercado e 'queima'.";
      case ObjectionType.MULTIPLE_AGENCIES:
        return "Ao colocar em várias imobiliárias, ninguém é responsável por vender, todos estão apenas à espera que alguém venda. Quando é de todos, não é de ninguém. Eu quero ser o responsável e prestar-lhe contas. Faz sentido?";
      default:
        return "Selecione uma objeção para ver o script.";
    }
  };

  const currentScriptText = aiResponse || getScript();

  const handleGenerateAI = async () => {
    if (!audience || !objection) return;
    setIsLoadingAi(true);
    const result = await generateScriptRefinement(audience, objection, getScript());
    setAiResponse(result);
    setIsLoadingAi(false);
  };

  const reset = () => {
    setAudience(null);
    setObjection(null);
    setAiResponse(null);
    setPhoneNumber('');
  };

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex-1 flex flex-col p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <MessageSquare className="text-red-600" />
            Script Assist
          </h2>
          {(audience || objection) && (
             <button onClick={reset} className="text-sm text-gray-500 hover:text-red-600 flex items-center gap-1">
               <RefreshCw size={14} /> Reiniciar
             </button>
          )}
        </div>

        {/* Step 1: Audience */}
        {!audience && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-700 mb-4">Com quem vais falar?</h3>
            {Object.values(AudienceType).map((t) => (
              <button
                key={t}
                onClick={() => setAudience(t)}
                className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-red-500 hover:bg-red-50 transition flex justify-between items-center group"
              >
                {t}
                <ChevronRight className="text-gray-300 group-hover:text-red-500" />
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Display Script & Objections */}
        {audience && (
          <div className="flex-1 flex flex-col space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 relative">
               <span className="absolute -top-3 left-4 bg-red-600 text-white text-xs px-2 py-1 rounded">
                 {objection ? 'Resposta à Objeção' : 'Abertura'}
               </span>
               <p className="text-gray-800 text-lg leading-relaxed mt-2 whitespace-pre-wrap">
                 {currentScriptText}
               </p>

               {/* Action Buttons */}
               <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Nº de Telefone (Opcional)"
                    className="w-full text-sm p-2 border border-gray-300 rounded-md focus:outline-none focus:border-red-500 bg-white"
                  />
                  <div className="flex gap-2">
                    <a
                      href={`tel:${phoneNumber}`}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors ${
                        phoneNumber 
                          ? 'bg-gray-800 text-white hover:bg-gray-900 shadow-sm' 
                          : 'bg-gray-200 text-gray-400 pointer-events-none'
                      }`}
                    >
                      <Phone size={16} /> Ligar
                    </a>
                    <a
                      href={`https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(currentScriptText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-500 text-white rounded-md text-sm font-medium hover:bg-green-600 shadow-sm transition-colors"
                    >
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                  </div>
               </div>

               {aiResponse && (
                 <button 
                  onClick={() => setAiResponse(null)}
                  className="mt-4 text-xs text-red-600 underline"
                 >
                   Voltar ao script padrão
                 </button>
               )}
            </div>

            {!objection && (
              <div>
                <h3 className="font-medium text-gray-700 mb-3">O cliente apresentou objeção?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {Object.values(ObjectionType).filter(t => t !== ObjectionType.NONE).map((obj) => (
                    <button
                      key={obj}
                      onClick={() => setObjection(obj)}
                      className="p-3 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 text-left transition"
                    >
                      {obj}
                    </button>
                  ))}
                  <button
                    onClick={() => {}}
                    className="p-3 text-sm bg-green-50 border border-green-200 text-green-700 rounded-lg text-center font-medium"
                  >
                    Agendar Reunião / Sucesso
                  </button>
                </div>
              </div>
            )}

            {objection && (
              <div className="flex flex-col gap-3">
                 <h3 className="font-medium text-gray-700">Outras opções:</h3>
                 <button
                   onClick={() => setObjection(null)}
                   className="p-3 bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200"
                 >
                   Voltar às objeções
                 </button>
                 <button
                   onClick={handleGenerateAI}
                   disabled={isLoadingAi}
                   className="p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex justify-center items-center gap-2"
                 >
                   {isLoadingAi ? (
                     <RefreshCw className="animate-spin" size={18} />
                   ) : (
                     <>
                        <RefreshCw size={18} />
                        Gerar Variação com IA
                     </>
                   )}
                 </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScriptWizard;