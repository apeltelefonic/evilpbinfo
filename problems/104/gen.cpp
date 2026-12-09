#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*104+29);
 if(t==1){puts("7 8\n1 2\n2 3\n3 1\n3 4\n4 5\n5 6\n6 4\n6 7");return 0;}
 if(t==2){puts("1 0");return 0;}
 int n=t<=4?8:t<=6?1000:100000;int m=t<=4?9:t<=6?1300:(t==10?99999:200000);
 set<pair<int,int>>S;vector<pair<int,int>>e;
 auto add=[&](int x,int y){if(x==y)return;if(x>y)swap(x,y);if(S.insert({x,y}).second)e.push_back({x,y});};
 if(t==10){for(int i=1;i<n;i++)add(i,i+1);}
 else if(t==9){for(int i=1;i<n;i++)add(i,i+1);add(1,n);}
 else{for(int i=2;i<=n&&(int)e.size()<m;i++)add(i,r()%(i-1)+1);while((int)e.size()<m){int x=r()%n+1;int y=x+1+r()%5;if(y<=n)add(x,y);else add(r()%n+1,r()%n+1);}}
 printf("%d %d\n",n,(int)e.size());for(auto&p:e)printf("%d %d\n",p.first,p.second);}
