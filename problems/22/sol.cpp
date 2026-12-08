#include <cstdio>
#include <vector>
int main(){ int n; scanf("%d",&n); std::vector<long long> v(n+2); for(int i=1;i<=n;i++) scanf("%lld",&v[i]);
 std::vector<int> p; for(int i=2;i<n;i++) if(v[i]>v[i-1]&&v[i]>v[i+1]) p.push_back(i);
 printf("%d\n",(int)p.size()); if(p.empty()) puts("NICIUNUL"); else { for(size_t i=0;i<p.size();i++) printf("%d%c",p[i],i+1==p.size()?'\n':' '); } }
