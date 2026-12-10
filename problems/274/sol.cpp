#include <cstdio>
#include <vector>
#include <algorithm>
int n,N;std::vector<long long>t;
void upd(int i,long long x){i+=N;t[i]=x;for(i>>=1;i;i>>=1)t[i]=std::min(t[2*i],t[2*i+1]);}
long long qry(int l,int r){long long m=4e18;for(l+=N,r+=N+1;l<r;l>>=1,r>>=1){if(l&1)m=std::min(m,t[l++]);if(r&1)m=std::min(m,t[--r]);}return m;}
int main(){int q;scanf("%d %d",&n,&q);N=1;while(N<n+1)N<<=1;t.assign(2*N,(long long)4e18);for(int i=1;i<=n;i++)scanf("%lld",&t[N+i]);for(int i=N-1;i;i--)t[i]=std::min(t[2*i],t[2*i+1]);
while(q--){int o;scanf("%d",&o);if(o==1){int i;long long x;scanf("%d %lld",&i,&x);upd(i,x);}else{int l,r;scanf("%d %d",&l,&r);printf("%lld\n",qry(l,r));}}}
