#include <bits/stdc++.h>
using namespace std;
int f[1001];int main(){int n;scanf("%d",&n);for(int i=0;i<n;i++){int x;scanf("%d",&x);f[x]++;}bool e=1;for(int v=0;v<=1000;v++)if(f[v]==1){printf(e?"%d":" %d",v);e=0;}puts(e?"NIMENI":"");}
