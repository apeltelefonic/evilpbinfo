#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*449);
if(t==1){puts("3 4\niadu\nxlrp\ncazn\n4\niad\ndur\nlac\niadul");return 0;}
int n=t<4?3:6,m=t<4?3:6;if(t==2){n=1;m=1;}int A=t==9?1:t==10?2:t<6?4:6;vector<string>g(n,string(m,'a'));for(auto&s:g)for(auto&ch:s)ch='a'+r()%A;
printf("%d %d\n",n,m);for(auto&s:g)puts(s.c_str());int q=20;printf("%d\n",q);
int di[]={1,-1,0,0},dj[]={0,0,1,-1};
for(int k=0;k<q;k++){int L=r()%10+1;string w;
 if(r()%2){int i=r()%n,j=r()%m;vector<vector<int>>u(n,vector<int>(m,0));w+=g[i][j];u[i][j]=1;for(int s=1;s<L;s++){vector<int>o;for(int d=0;d<4;d++){int x=i+di[d],y=j+dj[d];if(x>=0&&y>=0&&x<n&&y<m&&!u[x][y])o.push_back(d);}if(o.empty())break;int d=o[r()%o.size()];i+=di[d];j+=dj[d];u[i][j]=1;w+=g[i][j];}}
 else{for(int s=0;s<L;s++)w+='a'+r()%(A+1);}
 if(t==9&&k%2)w=string(9,'a')+"b";if(t==9&&k%2==0)w=string(10,'a');
 puts(w.c_str());}}
