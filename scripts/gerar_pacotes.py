"""Cria a release e o material de guarda do EduEvo a partir da lista revisada."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


RAIZ = Path(__file__).resolve().parents[1]
LISTA = RAIZ / "scripts" / "arquivos-pacote.txt"
ARQUIVOS_RAIZ = {
    ".env.example", ".gitignore", "README.md", "eslint.config.mjs",
    "next-env.d.ts", "next.config.ts", "package.json", "package-lock.json",
    "postcss.config.mjs", "tsconfig.json",
}
FORMATOS = {
    "src": {".ts", ".tsx", ".css", ".json"},
    "db": {".sql"},
    "docs": {".md", ".png"},
    "examples": {".csv", ".json"},
    "public": {".svg"},
    "scripts": {".mjs", ".py", ".txt"},
    "tests": {".ts"},
}


def sha256(conteudo: bytes) -> str:
    return hashlib.sha256(conteudo).hexdigest()


def arquivos_da_revisao() -> dict[str, bytes]:
    nomes = [linha.strip() for linha in LISTA.read_text(encoding="utf-8").splitlines()
             if linha.strip() and not linha.lstrip().startswith("#")]
    if len(set(nomes)) != len(nomes):
        raise ValueError("A lista de empacotamento contém nomes repetidos.")
    arquivos = {}
    for nome in nomes:
        caminho = PurePosixPath(nome)
        if caminho.as_posix() != nome or caminho.is_absolute() or ".." in caminho.parts or "\\" in nome:
            raise ValueError(f"Caminho inválido na lista: {nome}")
        if len(caminho.parts) == 1:
            permitido = nome in ARQUIVOS_RAIZ
        else:
            permitido = (
                all(not parte.startswith(".") for parte in caminho.parts)
                and caminho.suffix in FORMATOS.get(caminho.parts[0], set())
            )
        origem = RAIZ.joinpath(*caminho.parts)
        if not permitido or origem.resolve() != origem or not origem.is_file():
            raise ValueError(f"Arquivo ausente ou fora do escopo do pacote: {nome}")
        arquivos[nome] = origem.read_bytes()
    senha_exemplo = re.search(rb"(?m)^EDUEVO_PASSWORD=([^\r\n]*)", arquivos[".env.example"])
    if not senha_exemplo or senha_exemplo[1].strip():
        raise ValueError("O arquivo .env.example deve manter EDUEVO_PASSWORD vazio.")
    return arquivos


def criar_zip(destino: Path, arquivos: dict[str, bytes]) -> None:
    with ZipFile(destino, "x") as zip_file:
        for nome, conteudo in sorted(arquivos.items()):
            entrada = ZipInfo(nome, date_time=(1980, 1, 1, 0, 0, 0))
            entrada.create_system = 3
            entrada.external_attr = 0o100644 << 16
            zip_file.writestr(entrada, conteudo, compress_type=ZIP_DEFLATED, compresslevel=9)


def verificar_zip(destino: Path, arquivos: dict[str, bytes]) -> None:
    with ZipFile(destino) as zip_file:
        if zip_file.namelist() != sorted(arquivos) or zip_file.testzip() is not None:
            raise ValueError("A lista de entradas ou a integridade do ZIP está incorreta.")
        for nome, conteudo in arquivos.items():
            if zip_file.read(nome) != conteudo:
                raise ValueError(f"Arquivo divergente dentro do ZIP: {nome}")


def ficha_inpi(versao: str, destino: Path, hash_zip: str) -> str:
    return (
        f"# Dados para o pedido do EduEvo {versao}\n\n"
        "| Campo | Valor |\n| --- | --- |\n"
        "| Título | EduEvo |\n"
        f"| Revisão técnica | {versao} |\n"
        "| Linguagem principal | TypeScript |\n"
        "| Linguagem complementar | JavaScript |\n"
        "| Algoritmo | SHA-256 |\n"
        f"| Resumo digital para o e-Software | `{hash_zip}` |\n"
        f"| Arquivo exato sob guarda | `{destino.name}` |\n"
        "| Serviço | 730, Pedido de Registro de Programa de Computador |\n\n"
        "Confirme autoria, titularidade, datas e classificações antes de assinar. "
        "Use a Declaração de Veracidade oficial e a assinatura digital qualificada. "
        "O ZIP fica sob guarda do titular. Consulte `docs/registro-inpi.md` no arquivo de guarda.\n"
    )


def criar_pacote(tipo: str, pasta: Path) -> None:
    arquivos = arquivos_da_revisao()
    versao = json.loads(arquivos["package.json"])["version"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", versao):
        raise ValueError("A versão do package.json deve seguir o formato X.Y.Z.")
    dependencias = json.loads(arquivos["package-lock.json"])
    if dependencias["packages"][""]["version"] != versao:
        raise ValueError("As versões de package.json e package-lock.json devem coincidir.")

    sufixo = "-documentacao-tecnica" if tipo == "inpi" else ""
    zip_path = pasta / f"eduevo-v{versao}{sufixo}.zip"
    hash_path = pasta / (zip_path.name + ".sha256")
    ficha_path = pasta / f"eduevo-v{versao}-ficha-e-software.md"
    alvos = [zip_path, hash_path, *([ficha_path] if tipo == "inpi" else [])]
    if any(alvo.exists() for alvo in alvos):
        raise FileExistsError("A saída já existe. Use outra pasta com --saida.")

    manifesto = {
        "programa": "EduEvo", "versao": versao, "pacote": tipo,
        "arquivos": [{"caminho": nome, "bytes": len(conteudo), "sha256": sha256(conteudo)}
                     for nome, conteudo in sorted(arquivos.items())],
    }
    arquivos["MANIFESTO.json"] = (json.dumps(manifesto, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    pasta.mkdir(parents=True, exist_ok=True)
    criar_zip(zip_path, arquivos)
    verificar_zip(zip_path, arquivos)
    hash_zip = sha256(zip_path.read_bytes())
    with hash_path.open("x", encoding="ascii", newline="\n") as arquivo:
        arquivo.write(f"{hash_zip}  {zip_path.name}\n")
    if tipo == "inpi":
        with ficha_path.open("x", encoding="utf-8", newline="\n") as arquivo:
            arquivo.write(ficha_inpi(versao, zip_path, hash_zip))
    print(f"ZIP: {zip_path}")
    print(f"Entradas verificadas: {len(arquivos)}")
    print(f"SHA-256: {hash_zip}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tipo", choices=["release", "inpi"], required=True)
    parser.add_argument("--saida", type=Path, help="Pasta alternativa para uma nova cópia.")
    args = parser.parse_args()
    pasta = args.saida or RAIZ / ("deposito-inpi" if args.tipo == "inpi" else "release")
    try:
        criar_pacote(args.tipo, pasta.resolve())
    except (KeyError, OSError, ValueError) as erro:
        parser.exit(1, f"Falha no empacotamento: {erro}\n")


if __name__ == "__main__":
    main()
