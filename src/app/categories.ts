export type Subcategory = {
    id: string;
    label: string;
}

export type Category = {
    id: string;
    label: string;
    icon: string; // Icon name
    color: string;
    bg: string;
    subcategories: Subcategory[];
}

export const EXPENSE_CATEGORIES: Category[] = [
    {
        id: "moradia",
        label: "Moradia",
        icon: "home",
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
        subcategories: [
            { id: "aluguel", label: "Aluguel/Condomínio" },
            { id: "contas", label: "Contas (Luz, Água, Internet)" },
            { id: "manutencao", label: "Manutenção/Obras" },
            { id: "moveis", label: "Móveis e Decoração" },
            { id: "servicos", label: "Serviços (Diarista, etc)" },
        ]
    },
    {
        id: "alimentacao",
        label: "Alimentação",
        icon: "coffee",
        color: "text-orange-500",
        bg: "bg-orange-500/10",
        subcategories: [
            { id: "supermercado", label: "Supermercado" },
            { id: "restaurante", label: "Restaurantes e Padarias" },
            { id: "delivery", label: "Delivery (iFood, etc)" },
            { id: "lanches", label: "Lanches Rápido/Café" },
            { id: "feira", label: "Feira/Açougue" },
        ]
    },
    {
        id: "transporte",
        label: "Transporte",
        icon: "car",
        color: "text-sky-500",
        bg: "bg-sky-500/10",
        subcategories: [
            { id: "combustivel", label: "Combustível" },
            { id: "aplicativo", label: "Uber/99/Taxi" },
            { id: "publico", label: "Transporte Público" },
            { id: "manutencao_carro", label: "Manutenção e Seguro" },
            { id: "estacionamento", label: "Estacionamento/Pedágio" },
        ]
    },
    {
        id: "saude",
        label: "Saúde",
        icon: "heart",
        color: "text-emerald-500",
        bg: "bg-emerald-500/10",
        subcategories: [
            { id: "plano", label: "Plano de Saúde" },
            { id: "farmacia", label: "Farmácia/Medicamentos" },
            { id: "consultas", label: "Consultas e Exames" },
            { id: "terapia", label: "Terapia/Psicólogo" },
            { id: "academia", label: "Academia/Esportes" },
            { id: "equipamentos", label: "Equipamentos" },
            { id: "insumos", label: "Insumos" },
        ]
    },
    {
        id: "educacao",
        label: "Educação",
        icon: "graduation-cap",
        color: "text-purple-500",
        bg: "bg-purple-500/10",
        subcategories: [
            { id: "escola", label: "Mensalidade/Faculdade" },
            { id: "cursos", label: "Cursos Livres" },
            { id: "livros", label: "Livros e Materiais" },
            { id: "idiomas", label: "Aulas de Idiomas" },
            { id: "assinaturas_edu", label: "Assinaturas Educativas" },
        ]
    },
    {
        id: "compras",
        label: "Compras",
        icon: "shopping-bag",
        color: "text-pink-500",
        bg: "bg-pink-500/10",
        subcategories: [
            { id: "roupas", label: "Roupas e Calçados" },
            { id: "eletronicos", label: "Eletrônicos" },
            { id: "presentes", label: "Presentes" },
            { id: "beleza", label: "Beleza e Cosméticos" },
            { id: "pet", label: "Artigos para Pet" },
        ]
    },
    {
        id: "lazer",
        label: "Lazer e Diversão",
        icon: "party-popper",
        color: "text-red-500",
        bg: "bg-red-500/10",
        subcategories: [
            { id: "assinaturas", label: "Assinaturas (Netflix, Spotify)" },
            { id: "saidas", label: "Bares, Shows e Baladas" },
            { id: "cinema", label: "Cinema e Teatro" },
            { id: "viagens", label: "Viagens e Turismo" },
            { id: "jogos", label: "Jogos/Hobbies" },
        ]
    },
    {
        id: "pessoal",
        label: "Pessoal",
        icon: "user",
        color: "text-teal-500",
        bg: "bg-teal-500/10",
        subcategories: [
            { id: "cuidados", label: "Cuidados Pessoais/Salão" },
            { id: "impostos", label: "Impostos e Taxas (PF)" },
            { id: "servicos_pf", label: "Serviços Contratados (Advogado, etc)" },
            { id: "mesada", label: "Mesada/Dinheiro Livre" },
            { id: "imprevistos", label: "Imprevistos Pessoais" },
        ]
    },
    {
        id: "filhos",
        label: "Filhos",
        icon: "baby",
        color: "text-cyan-500",
        bg: "bg-cyan-500/10",
        subcategories: [
            { id: "escola_filhos", label: "Escola/Creche" },
            { id: "roupas_filhos", label: "Roupas e Acessórios" },
            { id: "atividades", label: "Atividades Extracurriculares" },
            { id: "saude_filhos", label: "Saúde e Pediatra" },
            { id: "brinquedos", label: "Brinquedos e Diversão" },
        ]
    },
    {
        id: "caridade",
        label: "Caridade",
        icon: "heart-handshake",
        color: "text-rose-500",
        bg: "bg-rose-500/10",
        subcategories: [
            { id: "dizimo", label: "Dízimo/Oferta Religiosa" },
            { id: "ongs", label: "Contribuição Mensal (ONGs)" },
            { id: "doacoes", label: "Doações Esporádicas" },
            { id: "ajuda_familiar", label: "Ajuda para Familiares" },
            { id: "trabalho_voluntario", label: "Custos de Trabalho Voluntário" },
        ]
    },
    {
        id: "projetos",
        label: "Projetos",
        icon: "briefcase",
        color: "text-amber-600",
        bg: "bg-amber-600/10",
        subcategories: [
            { id: "desenvolvimento_software", label: "Desenvolvimento de Software" },
            { id: "ferramentas", label: "Ferramentas/SaaS" },
            { id: "infraestrutura", label: "Infraestrutura/Hospedagem" },
            { id: "marketing", label: "Marketing/Anúncios" },
            { id: "freelancers", label: "Freelancers/Terceiros" },
        ]
    },
    {
        id: "investimento",
        label: "Investimentos & Proteção",
        icon: "piggy-bank",
        color: "text-lime-600",
        bg: "bg-lime-600/10",
        subcategories: [
            { id: "renda_fixa", label: "CDB/LCI/LCA/Tesouro" },
            { id: "renda_variavel", label: "Ações/FIIs/Cripto" },
            { id: "seguros", label: "Seguros (Vida, Auto, etc)" },
            { id: "previdencia", label: "Previdência Privada" },
            { id: "reserva", label: "Reserva de Emergência" },
        ]
    },
    {
        id: "outros",
        label: "Outros",
        icon: "box",
        color: "text-zinc-500",
        bg: "bg-zinc-500/10",
        subcategories: [
            { id: "taxas_bancarias", label: "Taxas Bancárias" },
            { id: "multas", label: "Multas e Juros" },
            { id: "desconhecido", label: "Gasto Desconhecido" },
            { id: "ajustes", label: "Ajuste de Saldo" },
            { id: "diversos", label: "Diversos/Avulsos" },
        ]
    }
];
