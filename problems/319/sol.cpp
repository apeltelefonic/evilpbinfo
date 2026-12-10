#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<long long>d(n+2,0);while(m--){int l,r;long long x;scanf("%d %d %lld",&l,&r,&x);d[l]+=x;d[r+1]-=x;}long long s=0;for(int i=1;i<=n;i++){s+=d[i];printf("%lld ",s);}puts("");}
