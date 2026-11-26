import { useState, useEffect } from 'react';
import { Text, ScrollView, TouchableOpacity, View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AppInput from '../../src/components/AppInput.js';
import AppButton from '../../src/components/AppButton.js';
import { listCategories } from '../../src/services/categoryService.js';
import { supabase } from '../../src/services/supabase.js';

export default function AddTransaction() {
    const router = useRouter();
    const [descricao, setDescricao] = useState('');
    const [valor, setValor] = useState('');
    const [tipo, setTipo] = useState('');
    const [categoriaId, setCategoriaId] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [data, setData] = useState(new Date().toISOString().slice(0, 10));
    const [observacao, setObservacao] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        (async () => {
            const { data, error } = await listCategories();
            if (error) Alert.alert('Erro', error.message);
            else setCategorias(data || []);
        })();
    }, []);

    const filtered = categorias.filter(x => x.tipo === tipo);

    async function handleSave() {
        const valorNumero = parseFloat(String(valor).replace(',', '.'));

        if (!descricao.trim()) return Alert.alert('Atenção', 'Informe a descrição.');
        if (isNaN(valorNumero) || valorNumero <= 0) return Alert.alert('Atenção', 'Informe um valor válido.');
        if (!tipo) return Alert.alert('Atenção', 'Escolha o tipo.');
        if (!categoriaId) return Alert.alert('Atenção', 'Escolha uma categoria.');

        setSaving(true);
        const { error } = await supabase.from('transacoes').insert({
            descricao: descricao.trim(),
            valor: valorNumero,
            tipo,
            categoria_id: categoriaId,
            data: new Date(data).toISOString(),
        });
        setSaving(false);

        if (error) {
            console.log('Erro ao salvar:', error);
            return Alert.alert('Erro', error.message);
        }

        Alert.alert('Sucesso', 'Transação salva!');
        router.back();
    }

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <AppInput label="Descrição" value={descricao} onChangeText={setDescricao} />
            <AppInput label="Valor" value={valor} onChangeText={setValor} keyboardType="decimal-pad" />

            <Text style={styles.label}>Tipo</Text>
            <View style={styles.row}>
                {['receita', 'despesa'].map(x => (
                    <TouchableOpacity
                        key={x}
                        style={[styles.type, x === tipo && styles.selected]}
                        onPress={() => { setTipo(x); setCategoriaId(null); }}>
                        <Text>{x === 'receita' ? 'Receita' : 'Despesa'}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Categoria</Text>
            <View style={styles.categories}>
                {!tipo && <Text>Escolha o tipo primeiro.</Text>}
                {filtered.map(x => (
                    <TouchableOpacity
                        key={x.id}
                        style={[styles.category, x.id === categoriaId && styles.selected]}
                        onPress={() => setCategoriaId(x.id)}>
                        <Text>{x.nome}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <AppInput label="Data (AAAA-MM-DD)" value={data} onChangeText={setData} />
            <AppInput label="Observação" value={observacao} onChangeText={setObservacao} multiline />

            <AppButton title={saving ? 'Salvando...' : 'Salvar transação'} onPress={handleSave} disabled={saving} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20, 
        backgroundColor: '#f8f9fa',
    },
    row: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 20
    },
    type: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#dcdde1',
        alignItems: 'center',
        backgroundColor: '#fff'
    },
    selected: {
        borderColor: '#00b894',
        backgroundColor: '#dff9f2'
    },
    label: {
        fontWeight: '700',
        marginBottom: 8
    },
    categories: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20
    },
    category: {
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#dcdde1',
        backgroundColor: '#fff'
    }
})