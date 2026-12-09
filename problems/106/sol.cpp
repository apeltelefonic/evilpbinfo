#include <bits/stdc++.h>
using namespace std;
int main(){ios::sync_with_stdio(false);int n;cin>>n;vector<int>p(n+1);vector<vector<int>>ch(n+1);int root=0;for(int i=1;i<=n;i++){cin>>p[i];if(p[i]==0)root=i;else ch[p[i]].push_back(i);}
 int leaves=0;for(int i=1;i<=n;i++)if(ch[i].empty())leaves++;
 vector<int>d(n+1,0);vector<int>q={root};int h=0;for(size_t k=0;k<q.size();k++){int u=q[k];h=max(h,d[u]);for(int w:ch[u]){d[w]=d[u]+1;q.push_back(w);}}
 cout<<root<<"\n"<<leaves<<"\n"<<h<<"\n";}
