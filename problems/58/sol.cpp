#include <bits/stdc++.h>
using namespace std;
int main(){int n,m;scanf("%d %d",&n,&m);int bi=0;long long bs=LLONG_MIN;for(int i=1;i<=n;i++){long long s=0;for(int j=0;j<m;j++){long long x;scanf("%lld",&x);s+=x;}if(s>bs){bs=s;bi=i;}}printf("%d %lld\n",bi,bs);}
