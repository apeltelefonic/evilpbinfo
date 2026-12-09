#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*97+3);
 if(t==1){puts("6 6 1\n1 2\n2 3\n3 1\n4 1\n3 5\n6 5");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;int m=t==2?0:t==3?3:2*n;if(t==10)m=200000;
 vector<pair<int,int>>e;if(t==9){for(int i=1;i<n;i++)e.push_back({i,i+1});m=n-1;}
 while((int)e.size()<m){int x=r()%n+1,y=r()%n+1;if(x!=y)e.push_back({x,y});}
 int s=t==9?1:r()%n+1;printf("%d %d %d\n",n,(int)e.size(),s);for(auto&p:e)printf("%d %d\n",p.first,p.second);}
