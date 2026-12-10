#include <cstdio>
#include <cstring>
int main(){int q;scanf("%d",&q);while(q--){long long a,b;scanf("%lld %lld",&a,&b);int f[10]={0};do{f[a%10]++;a/=10;}while(a);do{f[b%10]--;b/=10;}while(b);bool ok=true;for(int d=0;d<10;d++)if(f[d])ok=false;puts(ok?"DA":"NU");}}
