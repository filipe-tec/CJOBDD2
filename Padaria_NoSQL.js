// Padaria_NoSQL.js — Sistema de Gerenciamento de Padaria (MongoDB)
// Execução: mongosh "<URI de um conjunto de réplicas>" --file Padaria_NoSQL.js
// Requer MongoDB 5.0+ (conjunto de réplicas, por causa das transações).

const pad = db.getSiblingDB('padaria');
pad.dropDatabase();

const inteiro = { bsonType: ['int', 'long'] };
const naoNegativo = { bsonType: ['int', 'long'], minimum: 0 };
const positivo = { bsonType: ['int', 'long'], minimum: 1 };

pad.createCollection('categorias', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'nome', 'ativa'],
  properties: {
    _id: inteiro,
    nome: { bsonType: 'string', maxLength: 50 },
    descricao: { bsonType: 'string', maxLength: 150 },
    ativa: { bsonType: 'bool' } } } } });

pad.createCollection('fornecedores', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'nome', 'cnpj'],
  properties: {
    _id: inteiro,
    nome: { bsonType: 'string', maxLength: 100 },
    cnpj: { bsonType: 'string', maxLength: 18 },
    telefone: { bsonType: 'string', maxLength: 15 },
    email: { bsonType: 'string', maxLength: 100 } } } } });

pad.createCollection('insumos', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'nome', 'estoque', 'custo', 'unidade',
    'fornecedor'],
  properties: {
    _id: inteiro,
    nome: { bsonType: 'string', maxLength: 50 },
    estoque: naoNegativo,
    custo: naoNegativo,
    unidade: { bsonType: 'string', maxLength: 2 },
    fornecedor: inteiro } } } });

pad.createCollection('produtos', { validator: {
  $jsonSchema: {
    bsonType: 'object', additionalProperties: false,
    required: ['_id', 'nome', 'unidade', 'preco_custo',
      'preco_venda',
               'estoque', 'minimo', 'categoria'],
    properties: {
      _id: inteiro,
      nome: { bsonType: 'string', maxLength: 100 },
      unidade: { enum: ['UN', 'KG'] },
      preco_custo: naoNegativo,
      preco_venda: naoNegativo,
      cod_barra: { bsonType: 'string', maxLength: 13 },
      estoque: naoNegativo,
      minimo: naoNegativo,
      categoria: inteiro,
      receita: { bsonType: 'array', items: {
        bsonType: 'object', additionalProperties: false,
        required: ['insumo', 'qtd', 'unidade'],
        properties: {
          insumo: inteiro,
          qtd: positivo,
          unidade: { bsonType: 'string', maxLength: 2 } } } } } },
  $expr: { $eq: [
    { $size: { $setUnion: [{ $ifNull: ['$receita.insumo', []] },
      []] } },
    { $size: { $ifNull: ['$receita', []] } } ] } } });

pad.createCollection('funcionarios', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'nome', 'cpf', 'cargo', 'situacao', 'login',
             'salt', 'hash', 'perfil'],
  properties: {
    _id: inteiro,
    nome: { bsonType: 'string', maxLength: 100 },
    cpf: { bsonType: 'string', maxLength: 14 },
    cargo: { enum: ['Caixa', 'Padeiro', 'Padeiro Líder',
      'Gerente'] },
    situacao: { enum: ['Ativo', 'Férias', 'Afastado',
      'Desligado'] },
    login: { bsonType: 'string', maxLength: 30 },
    salt: { bsonType: 'string' },
    hash: { bsonType: 'string' },
    perfil: { enum: ['Operador', 'Gerente'] } } } } });

pad.createCollection('clientes', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'nome', 'limite', 'cadastro'],
  properties: {
    _id: inteiro,
    nome: { bsonType: 'string', maxLength: 100 },
    documento: { bsonType: 'string', maxLength: 18 },
    telefone: { bsonType: 'string', maxLength: 15 },
    endereco: { bsonType: 'string', maxLength: 150 },
    limite: naoNegativo,
    cadastro: { bsonType: 'date' },
    pagamentos: { bsonType: 'array', items: {
      bsonType: 'object', additionalProperties: false,
      required: ['_id', 'valor', 'data', 'forma'],
      properties: {
        _id: inteiro,
        valor: positivo,
        data: { bsonType: 'date' },
        forma: { enum: ['Dinheiro', 'Cartão',
          'PIX'] } } } } } } } });

pad.createCollection('producao', { validator: { $jsonSchema: {
  bsonType: 'object', additionalProperties: false,
  required: ['_id', 'data', 'qtd', 'produto', 'funcionario'],
  properties: {
    _id: inteiro,
    data: { bsonType: 'date' },
    qtd: positivo,
    obs: { bsonType: 'string', maxLength: 255 },
    produto: inteiro,
    funcionario: inteiro } } } });

pad.createCollection('vendas', { validator: {
  $jsonSchema: {
    bsonType: 'object', additionalProperties: false,
    required: ['_id', 'data', 'forma', 'funcionario', 'itens'],
    properties: {
      _id: inteiro,
      data: { bsonType: 'date' },
      forma: { enum: ['Dinheiro', 'Cartão', 'PIX', 'Fiado'] },
      funcionario: inteiro,
      cliente: { bsonType: ['int', 'long', 'null'] },
      itens: { bsonType: 'array', items: {
        bsonType: 'object', additionalProperties: false,
        required: ['produto', 'qtd', 'preco'],
        properties: {
          produto: inteiro,
          qtd: positivo,
          preco: naoNegativo } } } } },
  $expr: { $and: [
    { $eq: [
      { $size: { $setUnion: [{ $ifNull: ['$itens.produto', []] },
        []] } },
      { $size: { $ifNull: ['$itens', []] } } ] },
    { $or: [ { $ne: ['$forma', 'Fiado'] },
             { $ne: [{ $ifNull: ['$cliente', null] },
               null] } ] } ] } } });

pad.categorias.createIndex({ nome: 1 }, { unique: true });
pad.fornecedores.createIndex({ cnpj: 1 }, { unique: true });
pad.funcionarios.createIndex({ cpf: 1 }, { unique: true });
pad.funcionarios.createIndex({ login: 1 }, { unique: true });
pad.produtos.createIndex({ cod_barra: 1 }, { unique: true,
  partialFilterExpression: { cod_barra: { $type: 'string' } } });
pad.clientes.createIndex({ documento: 1 }, { unique: true,
  partialFilterExpression: { documento: { $type: 'string' } } });

pad.insumos.createIndex({ fornecedor: 1 });
pad.produtos.createIndex({ categoria: 1 });
pad.produtos.createIndex({ 'receita.insumo': 1 });
pad.producao.createIndex({ produto: 1 });
pad.producao.createIndex({ funcionario: 1 });
pad.vendas.createIndex({ cliente: 1 });
pad.vendas.createIndex({ funcionario: 1 });
pad.vendas.createIndex({ 'itens.produto': 1 });

const crypto = require('crypto');
const credencial = senha => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(senha, salt, 64).toString('hex');
  return { salt, hash };
};

pad.categorias.insertMany([
  { _id: 1, nome: 'Padaria',
    descricao: 'Pães frescos e assados diários', ativa: true },
  { _id: 2, nome: 'Confeitaria',
    descricao: 'Bolos, tortas e doces finos', ativa: true },
  { _id: 3, nome: 'Bebidas',
    descricao: 'Sucos, cafés e refrigerantes', ativa: true },
  { _id: 4, nome: 'Frios',
    descricao: 'Queijos, presuntos e laticínios', ativa: true },
  { _id: 5, nome: 'Sazonal', descricao: 'Produtos de época',
    ativa: false } ]);

pad.fornecedores.insertMany([
  { _id: 1, nome: 'Moinho S/A', cnpj: '11.111.111/0001-11',
    telefone: '1133334444', email: 'vendas@moinho.com.br' },
  { _id: 2, nome: 'Laticínios Vale', cnpj: '22.222.222/0001-22',
    telefone: '1234567890', email: 'contato@vale.com.br' },
  { _id: 3, nome: 'Distribuidora Café',
    cnpj: '33.333.333/0001-33',
    telefone: '11999998888', email: 'cafe@distribuidora.com' },
  { _id: 4, nome: 'Embalagens Bom Pack',
    cnpj: '44.444.444/0001-44',
    telefone: '1155556666', email: 'vendas@bompack.com.br' } ]);

pad.insumos.insertMany([
  { _id: 1, nome: 'Farinha de Trigo', estoque: 1000000,
    custo: 350, unidade: 'KG', fornecedor: 1 },
  { _id: 2, nome: 'Leite Integral', estoque: 200000, custo: 420,
    unidade: 'LT', fornecedor: 2 },
  { _id: 3, nome: 'Grão de Café', estoque: 50000, custo: 4500,
    unidade: 'KG', fornecedor: 3 },
  { _id: 4, nome: 'Manteiga', estoque: 30000, custo: 2500,
    unidade: 'KG', fornecedor: 2 },
  { _id: 5, nome: 'Açúcar Refinado', estoque: 300000, custo: 480,
    unidade: 'KG', fornecedor: 1 } ]);

pad.produtos.insertMany([
  { _id: 1, nome: 'Pão Francês', unidade: 'UN', preco_custo: 35,
    preco_venda: 100,
    cod_barra: '7891000000001', estoque: 500000, minimo: 100000,
      categoria: 1,
    receita: [{ insumo: 1, qtd: 500, unidade: 'KG' }] },
  { _id: 2, nome: 'Bolo de Cenoura', unidade: 'UN',
    preco_custo: 1200, preco_venda: 3500,
    cod_barra: '7891000000002', estoque: 10000, minimo: 2000,
      categoria: 2,
    receita: [{ insumo: 1, qtd: 3000, unidade: 'KG' },
      { insumo: 2, qtd: 2000, unidade: 'LT' }] },
  { _id: 3, nome: 'Café Expresso', unidade: 'UN',
    preco_custo: 150, preco_venda: 600,
    estoque: 150000, minimo: 10000, categoria: 3,
    receita: [{ insumo: 3, qtd: 200, unidade: 'KG' }] },
  { _id: 4, nome: 'Croissant', unidade: 'UN', preco_custo: 250,
    preco_venda: 750,
    cod_barra: '7891000000004', estoque: 30000, minimo: 10000,
      categoria: 1,
    receita: [{ insumo: 1, qtd: 1000, unidade: 'KG' },
      { insumo: 4, qtd: 500, unidade: 'KG' }] },
  { _id: 5, nome: 'Queijo Prato', unidade: 'KG',
    preco_custo: 3500, preco_venda: 5500,
    cod_barra: '7891000000005', estoque: 15000, minimo: 5000,
      categoria: 4 } ]);

pad.funcionarios.insertMany([
  { _id: 1, nome: 'Carlos Silva', cpf: '111.222.333-44',
    cargo: 'Caixa',
    situacao: 'Ativo', login: 'carlos.silva', perfil: 'Operador',
      ...credencial('caixa123') },
  { _id: 2, nome: 'Ana Pereira', cpf: '555.666.777-88',
    cargo: 'Padeiro Líder',
    situacao: 'Ativo', login: 'ana.pereira', perfil: 'Operador',
      ...credencial('padaria123') },
  { _id: 3, nome: 'Roberto Souza', cpf: '999.888.777-66',
    cargo: 'Gerente',
    situacao: 'Férias', login: 'roberto.souza', perfil: 'Gerente',
      ...credencial('gerente123') } ]);

pad.clientes.insertMany([
  { _id: 1, nome: 'Maria Oliveira', documento: '123.456.789-00',
    telefone: '12988887777',
    endereco: 'Rua das Flores, 123', limite: 25000,
      cadastro: ISODate('2026-05-25T12:00:00Z'),
    pagamentos: [
      { _id: 1, valor: 3000,
        data: ISODate('2026-05-28T15:00:00Z'), forma: 'PIX' },
      { _id: 2, valor: 1250,
        data: ISODate('2026-05-29T16:30:00Z'),
        forma: 'Dinheiro' } ] },
  { _id: 2, nome: 'João Fernandes', documento: '098.765.432-11',
    telefone: '12977776666',
    endereco: 'Av. Principal, 45', limite: 0,
      cadastro: ISODate('2026-05-25T12:00:00Z'), pagamentos: [] },
  { _id: 3, nome: 'Padaria Express',
    documento: '44.555.666/0001-77', telefone: '1233334444',
    endereco: 'Centro', limite: 100000,
      cadastro: ISODate('2026-05-25T12:00:00Z'), pagamentos: [] },
  { _id: 4, nome: 'Lucas Almeida', documento: '321.654.987-00',
    telefone: '12966665555',
    endereco: 'Rua do Comércio, 80', limite: 0,
      cadastro: ISODate('2026-05-25T12:00:00Z'),
      pagamentos: [] } ]);

pad.producao.insertMany([
  { _id: 1, data: ISODate('2026-05-28T06:00:00Z'), qtd: 200000,
    obs: 'Fornada da manhã', produto: 1, funcionario: 2 },
  { _id: 2, data: ISODate('2026-05-28T08:30:00Z'), qtd: 10000,
    obs: 'Bolos para encomenda', produto: 2, funcionario: 2 },
  { _id: 3, data: ISODate('2026-05-29T06:15:00Z'), qtd: 50000,
    obs: 'Croissants bem assados', produto: 4,
      funcionario: 2 } ]);

pad.vendas.insertMany([
  { _id: 1, data: ISODate('2026-05-26T09:15:00Z'),
    forma: 'Dinheiro',
    funcionario: 1, cliente: null,
    itens: [{ produto: 1, qtd: 15000, preco: 100 }, { produto: 3,
      qtd: 2000, preco: 600 }] },
  { _id: 2, data: ISODate('2026-05-27T10:40:00Z'), forma: 'Fiado',
    funcionario: 1, cliente: 1,
    itens: [{ produto: 2, qtd: 1000, preco: 3500 }, { produto: 4,
      qtd: 5000, preco: 750 }] },
  { _id: 3, data: ISODate('2026-05-28T08:05:00Z'), forma: 'PIX',
    funcionario: 1, cliente: 3, itens: [{ produto: 1, qtd: 50000,
      preco: 90 }] },
  { _id: 4, data: ISODate('2026-05-28T11:30:00Z'),
    forma: 'Cartão',
    funcionario: 1, cliente: 2, itens: [{ produto: 5, qtd: 500,
      preco: 5500 }] },
  { _id: 5, data: ISODate('2026-05-29T07:20:00Z'),
    forma: 'Dinheiro',
    funcionario: 2, cliente: null,
    itens: [{ produto: 1, qtd: 20000, preco: 100 }, { produto: 4,
      qtd: 3000, preco: 750 }] } ]);

function executar(rotina, confirmar = true) {
  const sessao = db.getMongo().startSession();
  try {
    sessao.startTransaction();
    const resultado = rotina(sessao.getDatabase('padaria'));
    if (confirmar) sessao.commitTransaction();
    else sessao.abortTransaction();
    return resultado;
  } catch (erro) {
    try { sessao.abortTransaction(); } catch (e) {}
    throw erro;
  } finally {
    sessao.endSession();
  }
}

function saldoFiado(sdb, cliente) {
  const c = sdb.clientes.findOne({ _id: cliente });
  const compras = sdb.vendas.aggregate([
    { $match: { cliente, forma: 'Fiado' } },
      { $unwind: '$itens' },
    { $group: { _id: null,
        total: { $sum: { $multiply: ['$itens.qtd',
          '$itens.preco'] } } } },
  ]).toArray();
  const comprado = Math.round((compras[0]?.total ?? 0) / 1000);
  const pago = (c.pagamentos ?? []).reduce((soma,
    p) => soma + p.valor, 0);
  return { limite: c.limite, saldo: comprado - pago };
}

function salvarVenda(sdb, venda) {
  const antiga = sdb.vendas.findOne({ _id: venda._id });
  const delta = {};
  for (const i of antiga?.itens ?? []) {
    delta[i.produto] = (delta[i.produto] ?? 0) + i.qtd;
  }
  for (const i of venda.itens) {
    delta[i.produto] = (delta[i.produto] ?? 0) - i.qtd;
  }
  for (const [id, variacao] of Object.entries(delta)) {
    const r = sdb.produtos.updateOne({ _id: Number(id) },
      { $inc: { estoque: variacao } });
    if (r.matchedCount === 0) {
      throw new Error('Produto inexistente.');
    }
  }
  sdb.vendas.replaceOne({ _id: venda._id }, venda,
    { upsert: true });
  if (venda.forma === 'Fiado') {
    const s = saldoFiado(sdb, venda.cliente);
    if (s.saldo > s.limite) {
      const erro = new Error('Limite de fiado excedido.');
      erro.codigo = 50001;
      throw erro;
    }
  }
}

function registrarProducao(sdb, lote) {
  const produto = sdb.produtos.findOne({ _id: lote.produto });
  if (!produto?.receita?.length) {
    const erro = new Error('A produção exige uma ficha técnica.');
    erro.codigo = 50002;
    throw erro;
  }
  for (const r of produto.receita) {
    const insumo = sdb.insumos.findOne({ _id: r.insumo });
    if (insumo.unidade !== r.unidade) {
      const msg = 'Unidade da ficha incompatível com o insumo.';
      const erro = new Error(msg);
      erro.codigo = 50003;
      throw erro;
    }
    const consumo = Math.round(lote.qtd * r.qtd / 10000);
    sdb.insumos.updateOne({ _id: r.insumo },
      { $inc: { estoque: -consumo } });
  }
  sdb.produtos.updateOne({ _id: lote.produto },
    { $inc: { estoque: lote.qtd } });
  sdb.producao.insertOne(lote);
}

function mostrar(n, resultado) {
  const linhas = resultado.toArray ? resultado.toArray() : resultado;
  print('### Consulta ' + n);
  print(EJSON.stringify(linhas, { relaxed: true }));
}

// ---- Consulta 1
{
mostrar(1, pad.produtos.aggregate([
  { $lookup: { from: 'categorias', localField: 'categoria',
      foreignField: '_id', as: 'cat' } },
  { $unwind: '$cat' },
  { $match: { 'cat.ativa': true, $expr: { $lte: [
      '$estoque', { $multiply: ['$minimo', 5] }] } } },
  { $project: { _id: 0, produto: '$nome', categoria: '$cat.nome',
      codigo: { $ifNull: ['$cod_barra', 'Sem Código'] },
      folga: { $divide: [
        { $subtract: ['$estoque', '$minimo'] }, 1000] } } },
  { $sort: { folga: 1 } }
]));
}

// ---- Consulta 2
{
pad.createView('vw_saldo_fiado', 'clientes', [
  { $lookup: { from: 'vendas', localField: '_id',
      foreignField: 'cliente', as: 'compras',
      pipeline: [
        { $match: { forma: 'Fiado' } }, { $unwind: '$itens' },
        { $group: { _id: null, total: { $sum: { $divide: [
            { $multiply: ['$itens.qtd', '$itens.preco'] },
            1000] } } } } ] } },
  { $set: {
      comprado: { $round: [{ $ifNull: [
        { $first: '$compras.total' }, 0] }, 0] },
      pago: { $sum: '$pagamentos.valor' } } },
  { $set: { saldo: { $subtract: ['$comprado', '$pago'] } } },
  { $project: { nome: 1, limite: 1, comprado: 1, pago: 1,
    saldo: 1 } }
]);
mostrar(2, pad.vw_saldo_fiado.aggregate([
  { $match: { limite: { $gt: 0 } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, cliente: '$nome',
      limite: { $divide: ['$limite', 100] },
      comprado: { $divide: ['$comprado', 100] },
      pago: { $divide: ['$pago', 100] },
      saldo: { $divide: ['$saldo', 100] },
      disponivel: { $divide: [
        { $subtract: ['$limite', '$saldo'] }, 100] } } }
]));
}

// ---- Consulta 3
{
mostrar(3, pad.funcionarios.aggregate([
  { $match: { situacao: 'Ativo', cargo: /Padeiro/ } },
  { $lookup: { from: 'producao', localField: '_id',
      foreignField: 'funcionario', as: 'lotes' } },
  { $project: { _id: 0, funcionario: '$nome', cargo: 1,
      lotes: { $size: '$lotes' },
      volume: { $divide: [{ $sum: '$lotes.qtd' }, 1000] } } }
]));
}

// ---- Consulta 4
{
mostrar(4, pad.insumos.aggregate([
  { $match: { estoque: { $lt: 100000 } } },
  { $lookup: { from: 'fornecedores', localField: 'fornecedor',
      foreignField: '_id', as: 'forn' } },
  { $unwind: '$forn' },
  { $sort: { 'forn.nome': 1, nome: 1 } },
  { $project: { _id: 0, fornecedor: '$forn.nome',
      email: '$forn.email', insumo: '$nome',
      estoque: { $divide: ['$estoque', 1000] }, unidade: 1 } }
]));
}

// ---- Consulta 5
{
mostrar(5, pad.produtos.aggregate([
  { $lookup: { from: 'vendas', let: { id: '$_id' }, as: 't',
      pipeline: [
        { $unwind: '$itens' },
        { $match: { $expr: { $eq: ['$itens.produto',
          '$$id'] } } },
        { $group: { _id: null, qtd: { $sum: '$itens.qtd' },
            receita: { $sum: { $multiply: [
              '$itens.qtd', '$itens.preco'] } } } } ] } },
  { $set: { t: { $first: '$t' } } },
  { $set: { margem: { $divide: [{ $subtract: [
      { $ifNull: ['$t.receita', 0] },
      { $multiply: [{ $ifNull: ['$t.qtd', 0] },
                    '$preco_custo'] }] }, 100000] } } },
  { $sort: { margem: -1, _id: 1 } },
  { $project: { _id: 0, produto: '$nome',
      unitario: { $divide: [
        { $subtract: ['$preco_venda', '$preco_custo'] }, 100] },
      qtd: { $divide: [{ $ifNull: ['$t.qtd', 0] }, 1000] },
      margem: { $round: ['$margem', 2] } } }
]));
}

// ---- Consulta 6
{
pad.createView('vw_custo_fabricacao', 'produtos', [
  { $unwind: '$receita' },
  { $lookup: { from: 'insumos', localField: 'receita.insumo',
      foreignField: '_id', as: 'ins' } },
  { $unwind: '$ins' },
  { $group: { _id: '$_id', produto: { $first: '$nome' },
      custo: { $sum: { $multiply: ['$receita.qtd',
        '$ins.custo'] } } } },
  { $project: { _id: 1, produto: 1,
      custo: { $round: [{ $divide: ['$custo', 1000000] }, 4] } } }
]);
mostrar(6, pad.vw_custo_fabricacao.find().sort({ _id: 1 }));
}

// ---- Consulta 7
{
mostrar(7, pad.vendas.aggregate([
  { $unwind: '$itens' },
  { $lookup: { from: 'funcionarios', localField: 'funcionario',
      foreignField: '_id', as: 'oper' } },
  { $unwind: '$oper' },
  { $lookup: { from: 'produtos', localField: 'itens.produto',
      foreignField: '_id', as: 'prod' } },
  { $unwind: '$prod' },
  { $sort: { _id: 1, 'prod.nome': 1 } },
  { $project: { _id: 0, venda: '$_id', operador: '$oper.nome',
      produto: '$prod.nome',
      total: { $round: [{ $divide: [{ $multiply: [
        '$itens.qtd', '$itens.preco'] }, 100000] }, 2] } } }
]));
}

// ---- Consulta 8
{
mostrar(8, pad.clientes.aggregate([
  { $lookup: { from: 'vendas', localField: '_id',
      foreignField: 'cliente', as: 'compras' } },
  { $match: { 'compras.0': { $exists: false } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, cliente: '$nome', telefone: 1 } }
]));
}

// ---- Consulta 9
{
mostrar(9, pad.produtos.aggregate([
  { $lookup: { from: 'producao', localField: '_id',
      foreignField: 'produto', as: 'lotes' } },
  { $match: { 'lotes.0': { $exists: false } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, produto: '$nome' } }
]));
}

// ---- Consulta 10
{
mostrar(10, pad.fornecedores.aggregate([
  { $lookup: { from: 'insumos', localField: '_id',
      foreignField: 'fornecedor', as: 'ins' } },
  { $unwind: { path: '$ins', preserveNullAndEmptyArrays: true } },
  { $sort: { nome: 1, 'ins.nome': 1 } },
  { $project: { _id: 0, empresa: '$nome',
      insumo: { $ifNull: ['$ins.nome', 'Nenhum Insumo'] } } }
]));
}

// ---- Consulta 11
{
mostrar(11, pad.vendas.aggregate([
  { $unwind: '$itens' },
  { $set: { valor: { $divide: [{ $multiply: [
      '$itens.qtd', '$itens.preco'] }, 100000] } } },
  { $group: { _id: '$forma', total: { $sum: '$valor' },
      medio: { $avg: '$valor' }, maior: { $max: '$valor' } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, pagamento: '$_id',
      total: { $round: ['$total', 2] },
      medio: { $round: ['$medio', 2] },
      maior: { $round: ['$maior', 2] } } }
]));
}

// ---- Consulta 12
{
mostrar(12, pad.produtos.aggregate([
  { $lookup: { from: 'categorias', localField: 'categoria',
      foreignField: '_id', as: 'cat' } },
  { $unwind: '$cat' },
  { $group: { _id: '$cat.nome',
    media: { $avg: '$preco_venda' } } },
  { $match: { media: { $gt: 1000 } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, categoria: '$_id',
      media: { $round: [{ $divide: ['$media', 100] }, 2] } } }
]));
}

// ---- Consulta 13
{
mostrar(13, pad.producao.aggregate([
  { $lookup: { from: 'produtos', localField: 'produto',
      foreignField: '_id', as: 'prod' } },
  { $unwind: '$prod' },
  { $lookup: { from: 'funcionarios', localField: 'funcionario',
      foreignField: '_id', as: 'oper' } },
  { $unwind: '$oper' },
  { $unwind: '$prod.receita' },
  { $lookup: { from: 'insumos', localField: 'prod.receita.insumo',
      foreignField: '_id', as: 'ins' } },
  { $unwind: '$ins' },
  { $lookup: { from: 'fornecedores', localField: 'ins.fornecedor',
      foreignField: '_id', as: 'forn' } },
  { $unwind: '$forn' },
  { $sort: { 'prod.nome': 1, _id: 1, 'ins.nome': 1 } },
  { $project: { _id: 0, lote: '$_id', produto: '$prod.nome',
      produzido_por: '$oper.nome', insumo: '$ins.nome',
      fornecedor: '$forn.nome' } }
]));
}

// ---- Consulta 14
{
mostrar(14, pad.producao.aggregate([
  { $match: { data: { $gte: ISODate('2026-05-28T00:00:00Z'),
                      $lt: ISODate('2026-05-30T00:00:00Z') } } },
  { $group: { _id: { $dateTrunc: { date: '$data', unit: 'day' } },
      total: { $sum: '$qtd' } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0,
      dia: { $dateToString: { format: '%d/%m/%Y',
        date: '$_id' } },
      producao: { $divide: ['$total', 1000] },
        meta: { $literal: 100 },
      resultado: { $cond: [{ $gte: ['$total', 100000] },
        'Meta atingida', 'Abaixo da meta'] } } }
]));
}

// ---- Consulta 15
{
mostrar(15, pad.produtos.aggregate([
  { $sort: { _id: 1 } },
  { $project: { _id: 0, produto: '$nome',
      atual: { $divide: ['$estoque', 1000] },
      minimo: { $divide: ['$minimo', 1000] },
      status: { $switch: { default: 'Normal - Estoque Adequado',
        branches: [
          { case: { $eq: ['$estoque', 0] },
            then: 'Esgotado - Interromper Vendas' },
          { case: { $lte: ['$estoque', { $multiply: ['$minimo',
            3] }] },
            then: 'Alerta - Repor Estoque' },
          { case: { $lte: ['$estoque', { $multiply: ['$minimo',
            5] }] },
            then: 'Atenção - Cobertura Baixa' } ] } } } }
]));
}

// ---- Consulta 16
{
mostrar(16, pad.produtos.aggregate([
  { $match: { _id: 1 } },
  { $project: { _id: 0, horas: { $map: {
      input: { $range: [1, 4] }, as: 'h', in: {
        hora: '$$h',
        saldo: { $max: [0, { $subtract: [
          '$estoque', { $multiply: ['$$h',
            50000] }] }] } } } } } },
  { $unwind: '$horas' },
  { $project: { hora: '$horas.hora',
      saldo: { $divide: ['$horas.saldo', 1000] } } },
  { $project: { _id: 0 } }
]));
}

// ---- Consulta 17
{
function reajustar(categoria, fator) {
  if (!(fator > 0)) {
    throw new Error('O fator de reajuste deve ser positivo.');
  }
  executar(sdb => {
    const r = sdb.produtos.updateMany({ categoria }, [
      { $set: { preco_venda: { $toLong: { $round: [{ $multiply: [
          { $toDecimal: '$preco_venda' },
            NumberDecimal(String(fator))
        ] }, 0] } } } } ]);
    if (r.matchedCount === 0) {
      throw new Error('Categoria sem produtos para reajustar.');
    }
  });
  print('Reajuste aplicado com sucesso.');
}

const lerPadaria = () =>
  pad.produtos.find({ categoria: 1 }).sort({ _id: 1 }).toArray();
const antes = lerPadaria();
reajustar(1, 1.10);
const depois = lerPadaria();
mostrar(17, depois.map((p, i) => ({ produto: p.nome,
  anterior: antes[i].preco_venda / 100,
    atual: p.preco_venda / 100 })));
}

// ---- Consulta 18
{
function autenticar(login, senha) {
  const f = pad.funcionarios.findOne({ login,
    situacao: 'Ativo' });
  if (!f) return 'Acesso negado';
  const calculado = crypto.scryptSync(senha, f.salt, 64);
  const esperado = Buffer.from(f.hash, 'hex');
  return crypto.timingSafeEqual(calculado, esperado)
    ? f.perfil : 'Acesso negado';
}
mostrar(18, [['Carlos — senha correta', 'carlos.silva', 'caixa123'],
 ['Carlos — senha incorreta', 'carlos.silva', 'errada'],
 ['Roberto — em férias', 'roberto.souza', 'gerente123']
].map(([cenario, login, senha]) =>
  ({ cenario, acesso: autenticar(login, senha) })));
}

// ---- Consulta 19
{
mostrar(19, pad.produtos.aggregate([
  { $sort: { _id: 1 } },
  { $project: { _id: 0, produto: '$nome',
      preco: { $concat: ['R$ ',
        { $toString: { $floor: { $divide: ['$preco_venda',
          100] } } },
        ',',
        { $substrCP: [{ $toString: { $add: [
          100, { $mod: ['$preco_venda', 100] }] } }, 1,
            2] } ] } } }
]));
}

// ---- Consulta 20
{
const vendasDoFuncionario = idFuncionario => pad.vendas.aggregate([
  { $match: { funcionario: idFuncionario } },
  { $lookup: { from: 'funcionarios', localField: 'funcionario',
      foreignField: '_id', as: 'func' } },
  { $lookup: { from: 'clientes', localField: 'cliente',
      foreignField: '_id', as: 'cli' } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, funcionario: { $first: '$func.nome' },
      venda: '$_id',
      data: { $dateToString: { format: '%d/%m/%Y %H:%M',
                               date: '$data' } },
      pagamento: '$forma',
      cliente: { $ifNull: [{ $first: '$cli.nome' },
        'Venda avulsa'] } } }
]).toArray();
mostrar(20, vendasDoFuncionario(1).concat(vendasDoFuncionario(2)));
}

// ---- Consulta 21
{
mostrar(21, executar(sdb => {
  sdb.clientes.insertOne({ _id: 5, nome: 'Cliente Teste',
    documento: '000.000.000-00', telefone: '12900000000',
    endereco: 'Rua de Teste, 0', limite: 0,
    cadastro: ISODate('2026-05-29T09:00:00Z'), pagamentos: [] });
  const c = sdb.clientes.findOneAndDelete({ _id: 5 });
  return [{ id: c._id, cliente: c.nome, cadastro: c.cadastro }];
}));
}

// ---- Consulta 22
{
mostrar(22, executar(sdb => {
  const antes = sdb.insumos.findOneAndUpdate({ _id: 1 },
    { $inc: { estoque: -10000 } }, { returnDocument: 'before' });
  const depois = sdb.insumos.findOne({ _id: 1 });
  return [{ insumo: antes.nome, antes: antes.estoque / 1000,
            durante: depois.estoque / 1000 }];
}, false));
}

// ---- Consulta 23
{
const kg = (sdb, colecao,
  id) => sdb[colecao].findOne({ _id: id }).estoque / 1000;

const venda = (id, produto, qtd, preco, extra = {}) => ({
  _id: id, data: ISODate('2026-05-29T12:00:00Z'),
    forma: 'Dinheiro',
  funcionario: 1, cliente: null, itens: [{ produto, qtd, preco }],
  ...extra });

const tentar = rotina => {
  try { executar(rotina, false); return 'Aceita (inesperado)'; }
  catch (e) {
    return e.code === 121 ? 'Erro 121: estoque negativo recusado'
                          : `Erro ${e.codigo}: ${e.message}`;
  }
};

const rows = executar(sdb => {
  const linhas = [];
  salvarVenda(sdb, venda(100, 3, 3000, 600));
  salvarVenda(sdb, venda(101, 3, 4000, 600));
  linhas.push(['Venda de sete cafés em dois lançamentos', kg(sdb,
    'produtos', 3)]);
  salvarVenda(sdb, venda(101, 3, 2000, 600));
  linhas.push(['Alteração de quatro para dois cafés', kg(sdb,
    'produtos', 3)]);
  salvarVenda(sdb, { ...venda(100, 3, 1, 1), itens: [] });
  salvarVenda(sdb, { ...venda(101, 3, 1, 1), itens: [] });
  linhas.push(['Exclusão dos itens das duas vendas', kg(sdb,
    'produtos', 3)]);
  registrarProducao(sdb, { _id: 100,
    data: ISODate('2026-05-29T13:00:00Z'),
    qtd: 100000, obs: 'Lote de teste', produto: 1,
      funcionario: 2 });
  linhas.push(['Produção de 100 pães',
    `Pão: ${kg(sdb, 'produtos', 1)} · ` +
    `Farinha: ${kg(sdb, 'insumos', 1)}`]);
  return linhas;
}, false).map(([operacao, resultado]) => ({ operacao,
  resultado }));

rows.push({ operacao: 'Venda de 100 kg de queijo',
  resultado: tentar(sdb => salvarVenda(sdb, venda(102, 5, 100000,
    5500))) });
rows.push({ operacao: 'Venda acima do limite do fiado',
  resultado: tentar(sdb => salvarVenda(sdb,
    venda(102, 5, 5000, 5500, { forma: 'Fiado',
      cliente: 1 }))) });
rows.push({ operacao: 'Mudança de uma venda para fiado',
  resultado: tentar(sdb => {
    salvarVenda(sdb, venda(103, 5, 5000, 5500));
    salvarVenda(sdb, venda(103, 5, 5000, 5500,
      { forma: 'Fiado', cliente: 1 }));
  }) });
rows.push({ operacao: 'Venda de 0,001 kg de queijo',
  resultado: 'Queijo: ' + executar(sdb => {
    salvarVenda(sdb, venda(104, 5, 1, 5500));
    return kg(sdb, 'produtos', 5);
  }, false) });

const restaurado = pad.vendas.countDocuments() === 5
  && pad.producao.countDocuments() === 3
  && pad.produtos.findOne({ _id: 1 }).estoque === 500000
  && pad.insumos.findOne({ _id: 1 }).estoque === 1000000;
rows.push({ operacao: 'Conferência após reversão',
  resultado: restaurado ? 'Estoques e registros restaurados'
                        : 'Divergência após a reversão' });
mostrar(23, rows);
}

// ---- Consulta 24
{
mostrar(24, pad.clientes.aggregate([
  { $project: { _id: 0, tipo: { $literal: 'Cliente' }, nome: 1,
      documento: { $ifNull: ['$documento', 'N/A'] } } },
  { $unionWith: { coll: 'fornecedores', pipeline: [
      { $project: { _id: 0, tipo: { $literal: 'Fornecedor' },
        nome: 1,
          documento: '$cnpj' } } ] } },
  { $unionWith: { coll: 'funcionarios', pipeline: [
      { $project: { _id: 0, tipo: { $literal: 'Funcionário' },
        nome: 1,
          documento: '$cpf' } } ] } },
  { $sort: { tipo: 1, nome: 1 } }
]));
}

// ---- Consulta 25
{
mostrar(25, pad.vendas.aggregate([
  { $unwind: '$itens' },
  { $group: { _id: '$itens.produto' } },
  { $lookup: { from: 'producao', localField: '_id',
      foreignField: 'produto', pipeline: [{ $limit: 1 }],
      as: 'lotes' } },
  { $match: { 'lotes.0': { $exists: true } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, id_produto: '$_id' } }
]));
}

// ---- Consulta 26
{
mostrar(26, pad.insumos.aggregate([
  { $lookup: { from: 'produtos', localField: '_id',
      foreignField: 'receita.insumo', pipeline: [{ $limit: 1 }],
      as: 'prod' } },
  { $match: { 'prod.0': { $exists: false } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, id_insumo: '$_id', insumo: '$nome' } }
]));
}

// ---- Consulta 27
{
mostrar(27, pad.funcionarios.aggregate([
  { $lookup: { from: 'vendas', localField: '_id',
      foreignField: 'funcionario', pipeline: [{ $limit: 1 }],
      as: 'v' } },
  { $lookup: { from: 'producao', localField: '_id',
      foreignField: 'funcionario', pipeline: [{ $limit: 1 }],
      as: 'p' } },
  { $match: { 'v.0': { $exists: true },
    'p.0': { $exists: true } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, funcionario: '$nome', cargo: 1 } }
]));
}

// ---- Consulta 28
{
mostrar(28, pad.categorias.aggregate([
  { $lookup: { from: 'produtos', localField: '_id',
      foreignField: 'categoria', as: 'estoque',
      pipeline: [{ $match: { estoque: { $gt: 0 } } },
                 { $limit: 1 }] } },
  { $match: { 'estoque.0': { $exists: true } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, categoria: '$nome' } }
]));
}

// ---- Consulta 29
{
mostrar(29, pad.produtos.aggregate([
  { $match: { categoria: { $ne: 1 } } },
  { $lookup: { from: 'produtos', as: 'ref', pipeline: [
      { $match: { categoria: 1 } },
      { $group: { _id: null,
        menor: { $min: '$preco_venda' } } }] } },
  { $match: { $expr: { $gt: ['$preco_venda',
      { $first: '$ref.menor' }] } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, produto: '$nome',
      preco: { $divide: ['$preco_venda', 100] } } }
]));
}

// ---- Consulta 30
{
mostrar(30, pad.produtos.aggregate([
  { $lookup: { from: 'produtos', as: 'ref', pipeline: [
      { $match: { categoria: 1 } },
      { $group: { _id: null,
        maior: { $max: '$preco_venda' } } }] } },
  { $match: { $expr: { $gt: ['$preco_venda',
      { $first: '$ref.maior' }] } } },
  { $sort: { nome: 1 } },
  { $project: { _id: 0, produto: '$nome',
      preco: { $divide: ['$preco_venda', 100] } } }
]));
}
