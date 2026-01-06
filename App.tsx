import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Button,
  ScrollView,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerMMKVInstance } from '@buoy-gg/storage';
import { FloatingDevTools } from '@buoy-gg/core';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { MMKV } from 'react-native-mmkv';

const queryClient = new QueryClient();
const storage = new MMKV();
// @ts-ignore
registerMMKVInstance('mmkv.default', storage);

type CreatedObject = {
  id: string;
  name: string;
};

function DemoQuery() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['restful-objects'],
    queryFn: async () => {
      const response = await fetch('https://api.restful-api.dev/objects');

      if (!response.ok) {
        throw new Error('Failed to load REST API demo data');
      }

      return response.json() as Promise<
        {
          id: string;
          name: string;
          data?: { price?: number; color?: string } | null;
        }[]
      >;
    },
  });

  if (isLoading) {
    return <Text style={styles.smallText}>Loading REST API demo…</Text>;
  }

  if (error) {
    return (
      <Text style={styles.smallText}>
        Error loading demo: {(error as Error).message}
      </Text>
    );
  }

  return (
    <View>
      <Button title="Refetch" onPress={() => refetch()} />
      {data?.map(item => (
        <Pressable key={item.id} onPress={() => console.log(item.id)}>
          <Text style={styles.smallText}>{item.name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function CreateObjectControls() {
  const localQueryClient = useQueryClient();
  const {
    mutate,
    data: createdObject,
    isPending: creating,
    error,
  } = useMutation<CreatedObject, Error, void>({
    mutationFn: async () => {
      const randomYear = 2018 + Math.floor(Math.random() * 7);
      const randomPrice = 1500 + Math.random() * 1000;

      const payload = {
        name: 'Apple MacBook Pro 16',
        data: {
          year: randomYear,
          price: Number(randomPrice.toFixed(2)),
          'CPU model': 'Intel Core i9',
          'Hard disk size': '1 TB',
        },
      };

      const response = await fetch('https://api.restful-api.dev/objects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to create REST API demo object');
      }

      const json = (await response.json()) as {
        id: string;
        name: string;
      };

      return { id: json.id, name: json.name };
    },
    onSuccess: () => {
      localQueryClient.invalidateQueries({ queryKey: ['restful-objects'] });
    },
  });

  return (
    <View>
      <Button
        title={creating ? 'Creating object…' : 'Create random MacBook'}
        onPress={() => mutate()}
        disabled={creating}
      />
      {error ? (
        <Text style={styles.smallText}>Create error: {error.message}</Text>
      ) : null}
      {createdObject ? (
        <Text style={styles.smallText}>
          Created object #{createdObject.id}: {createdObject.name}
        </Text>
      ) : null}
    </View>
  );
}

function MMKVExample() {
  const [value, setValue] = useState(
    storage.getString('@demo/mmkvCounter') ?? '0',
  );

  const increment = () => {
    const currentNumber = parseInt(value, 10) || 0;
    const nextNumber = currentNumber + 1;
    const nextValue = String(nextNumber);
    storage.set('@demo/mmkvCounter', nextValue);
    setValue(nextValue);
  };

  return (
    <View style={styles.mmkvSection}>
      <Text style={styles.sectionTitle}>MMKV Demo</Text>
      <Text style={styles.smallText}>@demo/mmkvCounter: {value}</Text>
      <Button title="Increase MMKV counter" onPress={increment} />
    </View>
  );
}

function AsyncStorageExample() {
  const seedDemoStorage = async () => {
    try {
      await AsyncStorage.setItem(
        '@demo/session',
        JSON.stringify({ userId: 123, name: 'Demo User' }),
      );
      await AsyncStorage.setItem('@demo/counter', '1');
    } catch (e) {
      console.warn('Failed to seed demo storage', e);
    }
  };

  const incrementDemoCounter = async () => {
    try {
      const current = await AsyncStorage.getItem('@demo/counter');
      const currentValue = current != null ? parseInt(current, 10) || 0 : 0;
      const nextValue = currentValue + 1;
      await AsyncStorage.setItem('@demo/counter', String(nextValue));
    } catch (e) {
      console.warn('Failed to increment demo counter', e);
    }
  };

  useEffect(() => {
    seedDemoStorage();
  }, []);

  return (
    <View style={styles.mmkvSection}>
      <Text style={styles.sectionTitle}>AsyncStorage Demo</Text>
      <Button title="Increase counter" onPress={incrementDemoCounter} />
    </View>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ScrollView style={styles.demoSection}>
          <Text style={styles.sectionTitle}>Buoy DevTools Demo</Text>

          <AsyncStorageExample />
          <MMKVExample />
          <CreateObjectControls />
          <DemoQuery />
        </ScrollView>

        <FloatingDevTools
          environment="dev"
          userRole="admin"
          defaultFloatingTools={[
            'environment',
            'query-wifi-toggle',
            'storage',
            'network',
            'query',
          ]}
          defaultDialTools={[
            'env',
            'network',
            'storage',
            'query',
            'highlight-updates-modal',
          ]}
          requiredEnvVars={['API_URL']}
        />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  demoSection: {
    marginTop: 64,
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  smallText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  mmkvSection: {
    marginTop: 16,
    marginBottom: 16,
  },
});

export default App;
