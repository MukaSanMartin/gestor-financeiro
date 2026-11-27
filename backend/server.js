
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import morgan from 'morgan';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Conectar no MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'gestor_financeiro'
})
.then(() => console.log('Conectado ao MongoDB'))
.catch(err => console.error('Erro na conexão:', err.message));

// Modelo Movimentacao
const movimentacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true, trim: true, minlength: 2 },
  tipo: {
    type: String,
    required: true,
    enum: ['receita', 'despesa']
  },
  categoria: { type: String, required: true, trim: true },
  valor: { type: Number, required: true, min: 0.01 },
  data: { type: Date, required: true }
}, {
  collection: 'movimentacoes',
  timestamps: true
});

const Movimentacao = mongoose.model(
  'Movimentacao',
  movimentacaoSchema,
  'movimentacoes'
);

// Rota inicial
app.get('/', (req, res) =>
  res.json({ msg: 'API rodando' })
);

// Criar movimentação
app.post('/api/movimentacoes', async (req, res) => {
  const movimentacao = await Movimentacao.create(req.body);
  res.status(201).json(movimentacao);
});

// Listar movimentações
app.get('/api/movimentacoes', async (req, res) => {
  const movimentacoes = await Movimentacao.find();
  res.json(movimentacoes);
});

// Atualizar movimentação
app.put('/api/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true, overwrite: true }
    );

    if (!movimentacao) {
      return res.status(404).json({
        error: 'Movimentação não encontrada'
      });
    }

    res.json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Excluir movimentação
app.delete('/api/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findByIdAndDelete(
      req.params.id
    );

    if (!movimentacao) {
      return res.status(404).json({
        error: 'Movimentação não encontrada'
      });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Consultar movimentação pelo ID
app.get('/api/movimentacoes/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const movimentacao = await Movimentacao.findById(req.params.id);

    if (!movimentacao) {
      return res.status(404).json({
        error: 'Movimentação não encontrada'
      });
    }

    res.json(movimentacao);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Iniciar servidor
app.listen(process.env.PORT, () => {
  console.log(
    `Servidor rodando em http://localhost:${process.env.PORT}`
  );
});
