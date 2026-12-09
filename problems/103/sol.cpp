#include <bits/stdc++.h>
using namespace std;
vector<int>P;int f(int x){while(P[x]!=x)x=P[x]=P[P[x]];return x;}
int main(){ios::sync_with_stdio(false);int n,m;cin>>n>>m;P.resize(n+1);vector<int>S(n+1,1);iota(P.begin(),P.end(),0);int comp=n;
 for(int i=0;i<m;i++){int x,y;cin>>x>>y;x=f(x);y=f(y);if(x!=y){if(S[x]<S[y])swap(x,y);P[y]=x;S[x]+=S[y];comp--;}}
 int mx=0;for(int i=1;i<=n;i++)if(f(i)==i)mx=max(mx,S[i]);cout<<comp<<" "<<mx<<"\n";}
