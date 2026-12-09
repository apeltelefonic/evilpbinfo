#include <cstdio>
#include <vector>
std::vector<long long> v,t;
long long ms(int l,int r){if(r-l<1)return 0;int m=(l+r)/2;long long c=ms(l,m)+ms(m+1,r);int i=l,j=m+1,k=l;
while(i<=m&&j<=r){if(v[i]<=v[j])t[k++]=v[i++];else{c+=m-i+1;t[k++]=v[j++];}}
while(i<=m)t[k++]=v[i++];while(j<=r)t[k++]=v[j++];for(int x=l;x<=r;x++)v[x]=t[x];return c;}
int main(){int n;scanf("%d",&n);v.resize(n);t.resize(n);for(auto&x:v)scanf("%lld",&x);printf("%lld\n",ms(0,n-1));}
