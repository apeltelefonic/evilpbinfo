#include <cstdio>
#include <vector>
int n;std::vector<long long>bit;void upd(int i,long long d){for(;i<=n;i+=i&-i)bit[i]+=d;}long long qry(int i){long long s=0;for(;i;i-=i&-i)s+=bit[i];return s;}
int main(){int q;scanf("%d %d",&n,&q);bit.assign(n+2,0);std::vector<long long>a(n+1);for(int i=1;i<=n;i++)scanf("%lld",&a[i]);
while(q--){int o;scanf("%d",&o);if(o==1){int l,r;long long x;scanf("%d %d %lld",&l,&r,&x);upd(l,x);if(r+1<=n)upd(r+1,-x);}else{int i;scanf("%d",&i);printf("%lld\n",a[i]+qry(i));}}}
