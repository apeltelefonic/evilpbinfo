#include <cstdio>
#include <vector>
int n;std::vector<long long>bit,a;
void upd(int i,long long d){for(;i<=n;i+=i&-i)bit[i]+=d;}long long qry(int i){long long s=0;for(;i;i-=i&-i)s+=bit[i];return s;}
int main(){int q;scanf("%d %d",&n,&q);bit.assign(n+1,0);a.assign(n+1,0);for(int i=1;i<=n;i++){scanf("%lld",&a[i]);upd(i,a[i]);}
while(q--){int o;scanf("%d",&o);if(o==1){int i;long long x;scanf("%d %lld",&i,&x);upd(i,x-a[i]);a[i]=x;}else{int l,r;scanf("%d %d",&l,&r);printf("%lld\n",qry(r)-qry(l-1));}}}
