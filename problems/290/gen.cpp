#include <bits/stdc++.h>
using namespace std;

// DAG aleator: ordine ascunsa, arce doar inainte
vector<pair<int,int>> rdag(mt19937&r,int n,int m,int span){vector<int>p(n);iota(p.begin(),p.end(),1);shuffle(p.begin(),p.end(),r);set<pair<int,int>>s;vector<pair<int,int>>e;int tries=0;
 while((int)e.size()<m&&tries<20*m+100){tries++;int i=r()%n,j=span?min(n-1,i+1+(int)(r()%span)):(int)(r()%n);if(i==j)continue;if(i>j)swap(i,j);if(s.insert({p[i],p[j]}).second)e.push_back({p[i],p[j]});}
 shuffle(e.begin(),e.end(),r);return e;}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*919);
if(t==1){puts("4 4\n1 2 3\n2 3 4\n1 3 5\n3 4 1");return 0;}
if(t==2){puts("1 0");return 0;}
int n=t<5?10:100000;auto e=rdag(r,n,t<5?12:t==5?n-1:t==6?50000:200000,t==5?1:t==7?5:0);
printf("%d %d\n",n,(int)e.size());for(auto&x:e)printf("%d %d %d\n",x.first,x.second,t==5?1000000000:(int)(r()%(t<5?10:1000000000))+1);}
