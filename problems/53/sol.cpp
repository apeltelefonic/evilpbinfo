#include <bits/stdc++.h>
using namespace std;
int f[1000001];int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++){int x;scanf("%d",&x);f[x]++;}int b=0;for(int v=1;v<=1000000;v++)if(f[v]>f[b])b=v;printf("%d %d\n",b,f[b]);}
