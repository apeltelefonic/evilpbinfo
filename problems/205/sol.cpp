#include <cstdio>
#include <vector>
typedef long long ll;std::vector<ll>a,tmp;
ll go(int l,int r){if(r-l<1)return 0;int m=(l+r)/2;ll c=go(l,m)+go(m+1,r);int j=m+1;for(int i=l;i<=m;i++){while(j<=r&&a[i]>2*a[j])j++;c+=j-(m+1);}
int i=l,k=l;j=m+1;while(i<=m||j<=r)tmp[k++]=(j>r||(i<=m&&a[i]<=a[j]))?a[i++]:a[j++];for(k=l;k<=r;k++)a[k]=tmp[k];return c;}
int main(){int n;scanf("%d",&n);a.resize(n);tmp.resize(n);for(auto&x:a)scanf("%lld",&x);printf("%lld\n",go(0,n-1));}
