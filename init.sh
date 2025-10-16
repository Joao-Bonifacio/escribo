#!/bin/bash

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}Iniciando o script de configuração para o projeto E-commerce...${NC}"
echo "-------------------------------------------------------------------"

if [ ! -d "backend" ] || [ ! -d "docker" ]; then
    echo -e "${RED}ERRO: A estrutura de pastas esperada ('backend/', 'docker/') não foi encontrada.${NC}"
    echo "Execute este script a partir do diretório raiz do projeto."
    exit 1
fi

echo -e "${YELLOW}Verificando pré-requisitos...${NC}"

if ! command -v node &> /dev/null || ! command -v npm &> /dev/null; then
    echo -e "${RED}ERRO: Node.js e/ou npm não encontrados. Por favor, instale-os para continuar.${NC}"
    exit 1
fi

if ! command -v docker &> /dev/null || ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}AVISO: Docker e/ou Docker Compose não encontrados.${NC}"
    echo "A opção de rodar o ambiente localmente com Docker não estará disponível."
fi

echo -e "${GREEN}Pré-requisitos mínimos atendidos.${NC}"
echo "-------------------------------------------------------------------"

echo -e "${YELLOW}Configurando automaticamente para Supabase (Remoto)...${NC}"
choice="1"

echo "-------------------------------------------------------------------"

cd backend

echo -e "${YELLOW}Navegando para a pasta 'backend' e instalando dependências...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}ERRO: Falha ao instalar as dependências na pasta 'backend'.${NC}"
    exit 1
fi
echo -e "${GREEN}Dependências instaladas com sucesso.${NC}"
echo "-------------------------------------------------------------------"

if [ -f ".env" ]; then
    echo -e "${YELLOW}O arquivo .env já existe em 'backend/'. Pulando criação.${NC}"
else
    echo -e "${YELLOW}Criando o arquivo .env em 'backend/' a partir do .env.example...${NC}"
    cp .env.example .env
fi

if [ "$choice" == "1" ]; then
    echo -e "\n🚨 ${YELLOW}AÇÃO NECESSÁRIA (Supabase)!${NC}"
    echo -e "Abra o arquivo ${GREEN}backend/.env${NC} e preencha as variáveis para conectar ao Supabase:"
    echo "- SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY"
    echo "- DATABASE_URL (Use a string de CONEXÃO DIRETA do Supabase)"
    echo "- POOLER_URL (Use a string do CONNECTION POOLER do Supabase)"
    echo "- RESEND_API_KEY"
    read -p "Pressione [Enter] para continuar após preencher o .env..."

    echo -e "${YELLOW}Aplicando migrações do Prisma no banco de dados Supabase...${NC}"
    npx prisma migrate dev --name init
    if [ $? -ne 0 ]; then
        echo -e "${RED}ERRO: Falha ao aplicar as migrações. Verifique a DATABASE_URL no .env e a conexão com o Supabase.${NC}"
        exit 1
    fi

elif [ "$choice" == "2" ]; then
    echo -e "${YELLOW}Subindo os contêineres do Docker...${NC}"
    (cd ../docker && docker-compose up -d)
    if [ $? -ne 0 ]; then
        echo -e "${RED}ERRO: Falha ao iniciar os contêineres do Docker.${NC}"
        exit 1
    fi
    echo -e "${GREEN}Contêineres Docker iniciados com sucesso.${NC}"

    echo -e "\n🚨 ${YELLOW}AÇÃO NECESSÁRIA (Docker)!${NC}"
    echo -e "Abra o arquivo ${GREEN}backend/.env${NC} e configure a DATABASE_URL para o banco local:"
    echo -e "A URL padrão é: ${GREEN}DATABASE_URL=\"postgresql://postgres:docker@localhost:5432/postgres\"${NC}"
    echo "As outras chaves do Supabase podem ser preenchidas com valores de exemplo por enquanto."
    read -p "Pressione [Enter] para continuar após ajustar o .env..."

    echo -e "${YELLOW}Aplicando migrações do Prisma no banco de dados Docker local...${NC}"
    sleep 5
    npx prisma migrate dev --name init
    if [ $? -ne 0 ]; then
        echo -e "${RED}ERRO: Falha ao aplicar as migrações. Verifique se os contêineres Docker estão rodando.${NC}"
        exit 1
    fi

else
    echo -e "${RED}Opção inválida. Saindo.${NC}"
    exit 1
fi

echo -e "${GREEN}Migrações aplicadas com sucesso!${NC}"
echo "-------------------------------------------------------------------"

echo -e "\n🎉 ${GREEN}Configuração concluída com sucesso!${NC}\n"
echo "O ambiente está pronto na pasta ${YELLOW}backend/${NC}."
echo "Para iniciar a aplicação, navegue até a pasta e execute:"
echo -e "  ${YELLOW}cd backend${NC}"
echo -e "  ${YELLOW}npm run start:dev${NC}"
echo ""