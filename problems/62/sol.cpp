#include <bits/stdc++.h>
using namespace std;
int main(){int n,m;scanf("%d %d",&n,&m);vector<vector<long long>>s(n+1,vector<long long>(m+1,0));for(int i=1;i<=n;i++)for(int j=1;j<=m;j++){long long x;scanf("%lld",&x);s[i][j]=x+s[i-1][j]+s[i][j-1]-s[i-1][j-1];}
int q;scanf("%d",&q);string o;while(q--){int a,b,c,d;scanf("%d %d %d %d",&a,&b,&c,&d);o+=to_string(s[c][d]-s[a-1][d]-s[c][b-1]+s[a-1][b-1]);o+='\n';}fputs(o.c_str(),stdout);}
